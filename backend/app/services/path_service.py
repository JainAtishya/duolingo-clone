"""Learning path builder deriving skill lock/unlock states and progress rings dynamically."""

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.exceptions import NotFoundError
from app.models import Course, Lesson, Skill, Unit, User, UserLessonProgress
from app.schemas import (
    CourseSummaryOut,
    LearningPathOut,
    LessonNodeOut,
    SkillNodeOut,
    SkillStatus,
    UnitOut,
)


def _select_active_course(courses: list[Course], active_course_id: int | None) -> Course:
    if not courses:
        raise NotFoundError("No active courses found.")

    for course in courses:
        if course.id == active_course_id:
            return course
    return courses[0]


def get_learning_path(db: Session, user: User) -> LearningPathOut:
    """Build the unit -> skill -> lesson tree in 3 eager queries via selectinload to prevent N+1 loops."""
    courses = list(db.scalars(select(Course).where(Course.is_active.is_(True)).order_by(Course.id)))
    active_course = _select_active_course(courses, user.active_course_id)

    units = list(
        db.scalars(
            select(Unit)
            .where(Unit.course_id == active_course.id)
            .order_by(Unit.order_index)
            .options(selectinload(Unit.skills).selectinload(Skill.lessons))
        )
    )

    progress_rows = list(
        db.scalars(select(UserLessonProgress).where(UserLessonProgress.user_id == user.id))
    )
    progress_by_lesson = {row.lesson_id: row for row in progress_rows}

    previous_skill_completed = True
    unit_outputs: list[UnitOut] = []

    for unit in units:
        skill_outputs: list[SkillNodeOut] = []

        for skill in unit.skills:
            total_lessons = len(skill.lessons)
            completed_lessons = sum(
                1 for lesson in skill.lessons if lesson.id in progress_by_lesson
            )

            if total_lessons > 0 and completed_lessons == total_lessons:
                status: SkillStatus = "completed"
            elif previous_skill_completed:
                status = "available"
            else:
                status = "locked"

            crowns = 1 if status == "completed" else 0
            lesson_outputs: list[LessonNodeOut] = []
            previous_lesson_completed = True

            for lesson in skill.lessons:
                progress = progress_by_lesson.get(lesson.id)
                is_completed = progress is not None
                is_locked = (status == "locked") or (not is_completed and not previous_lesson_completed)

                lesson_outputs.append(
                    LessonNodeOut(
                        id=lesson.id,
                        title=lesson.title,
                        lesson_number=lesson.lesson_number,
                        xp_reward=lesson.xp_reward,
                        is_completed=is_completed,
                        best_score=progress.best_score if progress else None,
                        is_locked=is_locked,
                    )
                )
                previous_lesson_completed = is_completed

            skill_outputs.append(
                SkillNodeOut(
                    id=skill.id,
                    title=skill.title,
                    description=skill.description,
                    icon_name=skill.icon_name,
                    order_index=skill.order_index,
                    status=status,
                    completed_lessons=completed_lessons,
                    total_lessons=total_lessons,
                    crowns=crowns,
                    lessons=lesson_outputs,
                )
            )
            previous_skill_completed = status == "completed"

        unit_outputs.append(
            UnitOut(
                id=unit.id,
                title=unit.title,
                description=unit.description,
                order_index=unit.order_index,
                color_hex=unit.color_hex,
                skills=skill_outputs,
            )
        )

    return LearningPathOut(
        course=CourseSummaryOut.model_validate(active_course),
        available_courses=[CourseSummaryOut.model_validate(c) for c in courses],
        units=unit_outputs,
    )


def is_lesson_unlocked(db: Session, user: User, lesson_id: int) -> bool:
    """Return True if lesson_id belongs to an active course and is completed or next in that course."""
    lesson_course_id = db.scalar(
        select(Course.id)
        .join(Unit, Unit.course_id == Course.id)
        .join(Skill, Skill.unit_id == Unit.id)
        .join(Lesson, Lesson.skill_id == Skill.id)
        .where(Lesson.id == lesson_id, Course.is_active.is_(True))
    )
    if lesson_course_id is None:
        return False

    ordered_lesson_ids = list(
        db.scalars(
            select(Lesson.id)
            .join(Skill, Lesson.skill_id == Skill.id)
            .join(Unit, Skill.unit_id == Unit.id)
            .where(Unit.course_id == lesson_course_id)
            .order_by(Unit.order_index, Skill.order_index, Lesson.lesson_number)
        )
    )
    if lesson_id not in ordered_lesson_ids:
        return False

    completed_ids = set(
        db.scalars(select(UserLessonProgress.lesson_id).where(UserLessonProgress.user_id == user.id))
    )
    if lesson_id in completed_ids:
        return True

    target_idx = ordered_lesson_ids.index(lesson_id)
    return all(earlier_id in completed_ids for earlier_id in ordered_lesson_ids[:target_idx])
