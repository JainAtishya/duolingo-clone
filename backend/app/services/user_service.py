"""Learner profile assembly and account action use-cases."""

from sqlalchemy import and_, func, or_, select
from sqlalchemy.orm import Session

from app.config import settings
from app.exceptions import NotFoundError
from app.models import Course, User, UserAchievement, UserLessonProgress
from app.schemas import UserProfileOut
from app.services.hearts_service import refill_hearts, refresh_hearts
from app.services.streak_service import (
    get_effective_daily_xp,
    get_effective_streak,
    simulate_streak_day,
)


def build_user_profile(db: Session, user: User) -> UserProfileOut:
    """Assemble live learner stats and only commit on GET if lazy heart regeneration modified user state."""
    next_heart_in_seconds = refresh_hearts(user)
    if db.is_modified(user):
        db.commit()

    completed_lessons_count = (
        db.scalar(
            select(func.count(UserLessonProgress.id)).where(UserLessonProgress.user_id == user.id)
        )
        or 0
    )
    achievements_count = (
        db.scalar(
            select(func.count(UserAchievement.id)).where(UserAchievement.user_id == user.id)
        )
        or 0
    )
    ahead_count = (
        db.scalar(
            select(func.count(User.id)).where(
                or_(
                    User.xp > user.xp,
                    and_(User.xp == user.xp, User.id < user.id),
                )
            )
        )
        or 0
    )
    leaderboard_rank = ahead_count + 1
    current_league = "Silver" if user.xp >= 300 else "Bronze"

    return UserProfileOut(
        id=user.id,
        username=user.username,
        display_name=user.display_name,
        avatar_color=user.avatar_color,
        active_course_id=user.active_course_id,
        xp=user.xp,
        gems=user.gems,
        hearts=user.hearts,
        max_hearts=settings.max_hearts,
        next_heart_in_seconds=next_heart_in_seconds,
        streak_days=get_effective_streak(user),
        longest_streak=user.longest_streak,
        last_activity_date=user.last_activity_date,
        daily_xp_goal=user.daily_xp_goal,
        daily_xp_today=get_effective_daily_xp(user),
        completed_lessons_count=completed_lessons_count,
        achievements_count=achievements_count,
        joined_at=user.created_at,
        current_league=current_league,
        top_3_finishes=1 if leaderboard_rank <= 3 else 0,
    )


def set_daily_goal(db: Session, user: User, daily_xp_goal: int) -> UserProfileOut:
    user.daily_xp_goal = daily_xp_goal
    db.commit()
    return build_user_profile(db, user)


def refill_and_get_profile(db: Session, user: User, method: str) -> UserProfileOut:
    refill_hearts(user, method=method)
    db.commit()
    return build_user_profile(db, user)


def simulate_streak_and_get_profile(db: Session, user: User, days_ahead: int) -> UserProfileOut:
    simulate_streak_day(user, days_ahead=days_ahead)
    db.commit()
    return build_user_profile(db, user)


def switch_active_course(db: Session, user: User, course_id: int) -> UserProfileOut:
    course = db.scalar(
        select(Course).where(Course.id == course_id, Course.is_active.is_(True))
    )
    if course is None:
        raise NotFoundError("Course not found.")

    user.active_course_id = course.id
    db.commit()
    return build_user_profile(db, user)
