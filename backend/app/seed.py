from datetime import datetime, timezone
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.data.french_course import FRENCH_COURSE
from app.data.gamification import ACHIEVEMENTS_DATA, LEADERBOARD_PEERS
from app.data.german_course import GERMAN_COURSE
from app.models import (
    Achievement,
    Course,
    Exercise,
    Lesson,
    Skill,
    Unit,
    User,
    UserAchievement,
    UserLessonProgress,
)


def _insert_course(db: Session, course_data: dict[str, Any]) -> tuple[Course, list[Lesson]]:
    course = Course(
        slug=course_data["slug"],
        title=course_data["title"],
        language_code=course_data["language_code"],
        flag_emoji=course_data["flag_emoji"],
        description=course_data["description"],
    )
    db.add(course)

    lessons_in_order: list[Lesson] = []
    for unit_idx, unit_data in enumerate(course_data["units"], start=1):
        unit = Unit(
            course=course,
            title=unit_data["title"],
            description=unit_data["description"],
            order_index=unit_idx,
            color_hex=unit_data["color_hex"],
        )
        db.add(unit)

        for skill_idx, skill_data in enumerate(unit_data["skills"], start=1):
            skill = Skill(
                unit=unit,
                title=skill_data["title"],
                description=skill_data["description"],
                icon_name=skill_data["icon_name"],
                order_index=skill_idx,
            )
            db.add(skill)

            for lesson_idx, lesson_data in enumerate(skill_data["lessons"], start=1):
                lesson = Lesson(
                    skill=skill,
                    title=lesson_data["title"],
                    lesson_number=lesson_idx,
                    xp_reward=lesson_data["xp_reward"],
                )
                db.add(lesson)
                lessons_in_order.append(lesson)

                for ex_idx, ex_data in enumerate(lesson_data["exercises"], start=1):
                    db.add(
                        Exercise(
                            lesson=lesson,
                            order_index=ex_idx,
                            exercise_type=ex_data["exercise_type"],
                            instruction=ex_data["instruction"],
                            prompt=ex_data["prompt"],
                            audio_text=ex_data["audio_text"],
                            hint=ex_data["hint"],
                            payload_json=ex_data["payload_json"],
                            answer_json=ex_data["answer_json"],
                        )
                    )

    return course, lessons_in_order


def seed_database(db: Session) -> None:
    """Idempotently populate courses, achievements, default learner, and leaderboard peers."""
    if db.scalar(select(Course.id).limit(1)) is not None:
        return

    french_course, french_lessons = _insert_course(db, FRENCH_COURSE)
    _insert_course(db, GERMAN_COURSE)

    achievements_by_code: dict[str, Achievement] = {}
    for ach_data in ACHIEVEMENTS_DATA:
        ach = Achievement(**ach_data)
        db.add(ach)
        achievements_by_code[ach.code] = ach

    # Flush so courses and achievements receive primary keys before linking the default learner.
    db.flush()

    now_utc = datetime.now(timezone.utc)
    today_utc = now_utc.date()

    default_learner = User(
        username="alex_learner",
        display_name="Alex (You)",
        avatar_color="#58CC02",
        active_course_id=french_course.id,
        xp=65,
        gems=130,
        hearts=5,
        hearts_updated_at=now_utc,
        streak_days=3,
        longest_streak=3,
        last_activity_date=today_utc,
        daily_xp_goal=30,
        daily_xp_today=15,
        daily_xp_date=today_utc,
    )
    db.add(default_learner)

    for peer in LEADERBOARD_PEERS:
        db.add(
            User(
                username=peer["username"],
                display_name=peer["display_name"],
                avatar_color=peer["avatar_color"],
                active_course_id=french_course.id,
                xp=peer["xp"],
                streak_days=peer["streak_days"],
                longest_streak=peer["streak_days"],
                last_activity_date=today_utc,
            )
        )

    db.flush()

    # Give the default learner Skill 1 completed (2/2) and Skill 2 halfway (1/2) on first boot.
    for lesson, score in zip(french_lessons[:3], [100, 80, 100]):
        db.add(
            UserLessonProgress(
                user_id=default_learner.id,
                lesson_id=lesson.id,
                best_score=score,
                attempts=1,
            )
        )

    for code in ("first_lesson", "perfect_lesson", "streak_3"):
        db.add(
            UserAchievement(
                user_id=default_learner.id,
                achievement_id=achievements_by_code[code].id,
            )
        )

    db.commit()
