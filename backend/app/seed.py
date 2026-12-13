"""Idempotent database seeder populating initial courses, starter learner state, and leaderboard peers."""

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


def _add_lessons_for_skill(skill: Skill, skill_data: dict[str, Any], db: Session) -> list[Lesson]:
    created: list[Lesson] = []
    for lesson_idx, lesson_data in enumerate(skill_data["lessons"], start=1):
        lesson = Lesson(
            skill=skill,
            title=lesson_data["title"],
            lesson_number=lesson_idx,
            xp_reward=lesson_data["xp_reward"],
        )
        db.add(lesson)
        created.append(lesson)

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
    return created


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
            lessons_in_order.extend(_add_lessons_for_skill(skill, skill_data, db))

    return course, lessons_in_order


def _sync_missing_curriculum(db: Session, course_data: dict[str, Any]) -> None:
    """Append newly added units/skills to an existing database without disturbing learner progress."""
    course = db.scalar(select(Course).where(Course.slug == course_data["slug"]))
    if course is None:
        return

    existing_units = {
        unit.order_index: unit
        for unit in db.scalars(select(Unit).where(Unit.course_id == course.id))
    }

    changed = False
    for unit_idx, unit_data in enumerate(course_data["units"], start=1):
        unit = existing_units.get(unit_idx)
        if unit is None:
            unit = Unit(
                course_id=course.id,
                title=unit_data["title"],
                description=unit_data["description"],
                order_index=unit_idx,
                color_hex=unit_data["color_hex"],
            )
            db.add(unit)
            db.flush()
            changed = True
        elif unit.color_hex != unit_data["color_hex"] or unit.title != unit_data["title"]:
            unit.color_hex = unit_data["color_hex"]
            unit.title = unit_data["title"]
            unit.description = unit_data["description"]
            changed = True

        existing_skills = {
            s.title: s for s in db.scalars(select(Skill).where(Skill.unit_id == unit.id))
        }
        next_order = max((s.order_index for s in existing_skills.values()), default=0) + 1
        for skill_data in unit_data["skills"]:
            if skill_data["title"] in existing_skills:
                continue
            skill = Skill(
                unit_id=unit.id,
                title=skill_data["title"],
                description=skill_data["description"],
                icon_name=skill_data["icon_name"],
                order_index=next_order,
            )
            next_order += 1
            db.add(skill)
            _add_lessons_for_skill(skill, skill_data, db)
            changed = True

    if changed:
        db.commit()


def _sync_achievements(db: Session) -> None:
    """Keep existing achievement titles/icons synced with ACHIEVEMENTS_DATA definitions."""
    existing = {a.code: a for a in db.scalars(select(Achievement))}
    changed = False
    for ach_data in ACHIEVEMENTS_DATA:
        row = existing.get(ach_data["code"])
        if row is None:
            db.add(Achievement(**ach_data))
            changed = True
        elif (
            row.title != ach_data["title"]
            or row.description != ach_data["description"]
            or row.icon_name != ach_data["icon_name"]
        ):
            row.title = ach_data["title"]
            row.description = ach_data["description"]
            row.icon_name = ach_data["icon_name"]
            changed = True
    if changed:
        db.commit()


def seed_database(db: Session) -> None:
    """Idempotently populate courses, achievements, default learner, and leaderboard peers."""
    if db.scalar(select(Course.id).limit(1)) is not None:
        _sync_missing_curriculum(db, FRENCH_COURSE)
        _sync_missing_curriculum(db, GERMAN_COURSE)
        _sync_achievements(db)
        return

    french_course, french_lessons = _insert_course(db, FRENCH_COURSE)
    _insert_course(db, GERMAN_COURSE)

    achievements_by_code: dict[str, Achievement] = {}
    for ach_data in ACHIEVEMENTS_DATA:
        ach = Achievement(**ach_data)
        db.add(ach)
        achievements_by_code[ach.code] = ach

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
