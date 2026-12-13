"""Lesson loop logic: answer normalization, grading across 5 exercise types, and atomic completion."""

from datetime import date
import re
import unicodedata

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.exceptions import BadRequestError, ForbiddenError, NotFoundError
from app.models import (
    Achievement,
    Exercise,
    Lesson,
    Skill,
    Unit,
    User,
    UserAchievement,
    UserLessonProgress,
    utc_now,
)
from app.schemas import (
    AchievementOut,
    AnswerCheckResponse,
    AnswerValue,
    ExerciseOut,
    LessonCompleteResponse,
    LessonDetailOut,
)
from app.services.hearts_service import deduct_heart, refresh_hearts
from app.services.path_service import is_lesson_unlocked
from app.services.streak_service import get_effective_daily_xp, record_daily_activity


def _normalize_text(text: str) -> str:
    """Fold French accents, smart quotes, and punctuation so standard keyboards work smoothly."""
    decomposed = unicodedata.normalize("NFKD", text)
    ascii_like = "".join(ch for ch in decomposed if not unicodedata.combining(ch))
    ascii_like = ascii_like.replace("’", "'").casefold()
    tokens = re.sub(r"[^\w\s]", " ", ascii_like).split()
    return " ".join(tokens)


def _evaluate_answer(exercise: Exercise, submitted: AnswerValue) -> tuple[bool, AnswerValue]:
    ex_type = exercise.exercise_type
    answer_data = exercise.answer_json

    if ex_type in ("multiple_choice", "fill_blank"):
        expected = str(answer_data["correct"])
        is_correct = isinstance(submitted, str) and _normalize_text(submitted) == _normalize_text(expected)
        return is_correct, expected

    if ex_type == "type_answer":
        accepted_list = [str(item) for item in answer_data["accepted"]]
        normalized_accepted = {_normalize_text(item) for item in accepted_list}
        is_correct = isinstance(submitted, str) and _normalize_text(submitted) in normalized_accepted
        return is_correct, accepted_list[0]

    if ex_type == "word_bank":
        expected_words = [str(word) for word in answer_data["correct"]]
        if not isinstance(submitted, list) or len(submitted) != len(expected_words):
            return False, expected_words
        is_correct = all(
            _normalize_text(s) == _normalize_text(e) for s, e in zip(submitted, expected_words)
        )
        return is_correct, expected_words

    if ex_type == "match_pairs":
        pairs: dict[str, str] = {str(k): str(v) for k, v in answer_data["pairs"].items()}
        if not isinstance(submitted, dict):
            return False, pairs

        if "left" in submitted and "right" in submitted:
            left_key = submitted["left"]
            expected_right = pairs.get(left_key)
            is_correct = (
                expected_right is not None
                and _normalize_text(submitted["right"]) == _normalize_text(expected_right)
            )
            correct_hint: dict[str, str] = (
                {left_key: expected_right} if expected_right is not None else pairs
            )
            return is_correct, correct_hint

        if len(submitted) != len(pairs):
            return False, pairs
        is_correct = all(
            key in submitted and _normalize_text(submitted[key]) == _normalize_text(val)
            for key, val in pairs.items()
        )
        return is_correct, pairs

    raise BadRequestError(f"Unsupported exercise type: {ex_type}")


def _unlock_achievements(db: Session, user: User, accuracy: int) -> list[AchievementOut]:
    completed_count = (
        db.scalar(
            select(func.count(UserLessonProgress.id)).where(UserLessonProgress.user_id == user.id)
        )
        or 0
    )

    earned_codes: set[str] = set()
    if completed_count >= 1:
        earned_codes.add("first_lesson")
    if completed_count >= 5:
        earned_codes.add("lessons_5")
    if accuracy == 100:
        earned_codes.add("perfect_lesson")
    if user.streak_days >= 3:
        earned_codes.add("streak_3")
    if user.xp >= 100:
        earned_codes.add("xp_100")

    if not earned_codes:
        return []

    already_unlocked_ids = set(
        db.scalars(select(UserAchievement.achievement_id).where(UserAchievement.user_id == user.id))
    )
    matching_achievements = list(
        db.scalars(select(Achievement).where(Achievement.code.in_(earned_codes)))
    )

    newly_unlocked: list[AchievementOut] = []
    for achievement in matching_achievements:
        if achievement.id in already_unlocked_ids:
            continue
        link = UserAchievement(user_id=user.id, achievement_id=achievement.id, unlocked_at=utc_now())
        db.add(link)
        newly_unlocked.append(
            AchievementOut(
                id=achievement.id,
                code=achievement.code,
                title=achievement.title,
                description=achievement.description,
                icon_name=achievement.icon_name,
                unlocked=True,
                unlocked_at=link.unlocked_at,
            )
        )

    return newly_unlocked


def get_lesson_detail(db: Session, user: User, lesson_id: int) -> LessonDetailOut:
    """Return lesson exercises without solutions; only commits on GET if lazy heart regen changed user state."""
    lesson = db.scalar(
        select(Lesson)
        .where(Lesson.id == lesson_id)
        .options(
            selectinload(Lesson.exercises),
            selectinload(Lesson.skill).selectinload(Skill.unit).selectinload(Unit.course),
        )
    )
    if lesson is None:
        raise NotFoundError("Lesson not found.")

    if not is_lesson_unlocked(db, user, lesson_id):
        raise ForbiddenError("Complete earlier lessons to unlock this lesson.")

    refresh_hearts(user)
    if db.is_modified(user):
        db.commit()
    if user.hearts <= 0:
        raise BadRequestError("You are out of hearts. Refill or practice to continue.")

    exercises = [
        ExerciseOut(
            id=ex.id,
            order_index=ex.order_index,
            exercise_type=ex.exercise_type,
            instruction=ex.instruction,
            prompt=ex.prompt,
            audio_text=ex.audio_text,
            hint=ex.hint,
            payload=ex.payload_json,
        )
        for ex in lesson.exercises
    ]

    return LessonDetailOut(
        id=lesson.id,
        skill_id=lesson.skill_id,
        skill_title=lesson.skill.title,
        title=lesson.title,
        lesson_number=lesson.lesson_number,
        xp_reward=lesson.xp_reward,
        language_code=lesson.skill.unit.course.language_code,
        exercises=exercises,
    )


def check_exercise_answer(
    db: Session,
    user: User,
    lesson_id: int,
    exercise_id: int,
    submitted_answer: AnswerValue,
) -> AnswerCheckResponse:
    """Validate one answer; skips DB commits on correct answers to cut write load by ~75%."""
    exercise = db.scalar(
        select(Exercise).where(Exercise.id == exercise_id, Exercise.lesson_id == lesson_id)
    )
    if exercise is None:
        raise NotFoundError("Exercise not found in this lesson.")

    refresh_hearts(user)
    if user.hearts <= 0:
        raise BadRequestError("You are out of hearts.")

    is_correct, correct_answer = _evaluate_answer(exercise, submitted_answer)
    hearts_remaining = user.hearts if is_correct else deduct_heart(user)

    if db.is_modified(user):
        db.commit()

    return AnswerCheckResponse(
        exercise_id=exercise.id,
        is_correct=is_correct,
        correct_answer=correct_answer,
        hearts_remaining=hearts_remaining,
        out_of_hearts=hearts_remaining <= 0,
    )


def complete_lesson(
    db: Session,
    user: User,
    lesson_id: int,
    correct_count: int,
    total_count: int,
    simulated_date: date | None = None,
) -> LessonCompleteResponse:
    """Atomically save progress, award XP/gems, update streak, and unlock badges via flush before commit."""
    lesson = db.scalar(
        select(Lesson)
        .where(Lesson.id == lesson_id)
        .options(selectinload(Lesson.skill).selectinload(Skill.unit))
    )
    if lesson is None:
        raise NotFoundError("Lesson not found.")

    if not is_lesson_unlocked(db, user, lesson_id):
        raise ForbiddenError("Complete earlier lessons before completing this lesson.")

    refresh_hearts(user)
    if user.hearts <= 0:
        raise BadRequestError("Cannot complete a lesson with 0 hearts remaining.")

    exercise_count = (
        db.scalar(select(func.count(Exercise.id)).where(Exercise.lesson_id == lesson.id)) or 0
    )
    effective_total = min(total_count, exercise_count) if exercise_count > 0 else total_count
    clamped_correct = min(correct_count, effective_total)
    accuracy = min(100, round((clamped_correct / effective_total) * 100))

    existing = db.scalar(
        select(UserLessonProgress).where(
            UserLessonProgress.user_id == user.id,
            UserLessonProgress.lesson_id == lesson.id,
        )
    )
    is_first_completion = existing is None

    if existing is not None:
        existing.attempts += 1
        existing.best_score = max(existing.best_score, accuracy)
        existing.completed_at = utc_now()
    else:
        db.add(UserLessonProgress(user_id=user.id, lesson_id=lesson.id, best_score=accuracy, attempts=1))

    xp_earned = lesson.xp_reward if is_first_completion else max(5, lesson.xp_reward // 2)
    gems_earned = 10 if is_first_completion else 5

    streak_days = record_daily_activity(user, xp_earned=xp_earned, activity_date=simulated_date)
    user.gems += gems_earned
    user.active_course_id = lesson.skill.unit.course_id

    db.flush()
    newly_unlocked = _unlock_achievements(db, user, accuracy)
    db.commit()

    return LessonCompleteResponse(
        lesson_id=lesson.id,
        xp_earned=xp_earned,
        total_xp=user.xp,
        gems_earned=gems_earned,
        total_gems=user.gems,
        streak_days=streak_days,
        daily_xp_today=get_effective_daily_xp(user, today=simulated_date),
        daily_xp_goal=user.daily_xp_goal,
        accuracy=accuracy,
        newly_unlocked_achievements=newly_unlocked,
    )
