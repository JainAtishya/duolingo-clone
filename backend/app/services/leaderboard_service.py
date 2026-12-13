"""Leaderboard ranking and achievement badge queries."""

from sqlalchemy import and_, func, or_, select
from sqlalchemy.orm import Session

from app.models import Achievement, User, UserAchievement, UserLessonProgress
from app.schemas import AchievementOut, LeaderboardEntryOut, LeaderboardOut
from app.services.streak_service import get_effective_streak

_ACHIEVEMENT_ORDER = ["streak_3", "xp_100", "first_lesson", "lessons_5", "perfect_lesson"]

_ACHIEVEMENT_TIERS: dict[str, list[tuple[int, str]]] = {
    "streak_3": [
        (5, "Reach a 5 day streak"),
        (14, "Reach a 14 day streak"),
        (30, "Reach a 30 day streak"),
    ],
    "xp_100": [
        (100, "Earn 100 XP"),
        (250, "Earn 250 XP"),
        (500, "Earn 500 XP"),
    ],
    "first_lesson": [
        (1, "Complete your very first lesson"),
        (2, "Reach Top 3 in Bronze League"),
    ],
    "lessons_5": [
        (10, "Complete 10 different lessons"),
        (20, "Complete 20 different lessons"),
        (32, "Complete 32 different lessons"),
    ],
    "perfect_lesson": [
        (3, "Finish 3 lessons with 100% accuracy"),
        (8, "Finish 8 lessons with 100% accuracy"),
        (15, "Finish 15 lessons with 100% accuracy"),
    ],
}


def _resolve_tier(code: str, metric: int, fallback_desc: str) -> tuple[int, int, int, str]:
    tiers = _ACHIEVEMENT_TIERS.get(code)
    if not tiers:
        return 1, min(metric, 1), 1, fallback_desc

    for idx, (target, desc) in enumerate(tiers, start=1):
        if metric < target:
            return idx, metric, target, desc

    last_target, last_desc = tiers[-1]
    return len(tiers), last_target, last_target, last_desc


def get_leaderboard(db: Session, current_user: User, limit: int = 20) -> LeaderboardOut:
    """Rank learners by indexed XP with deterministic id tie-breaks; swaps cleanly to Redis Sorted Sets at scale."""
    top_users = list(
        db.scalars(
            select(User)
            .order_by(User.xp.desc(), User.id.asc())
            .limit(limit)
        )
    )

    entries: list[LeaderboardEntryOut] = []
    current_user_rank: int | None = None

    for rank, learner in enumerate(top_users, start=1):
        is_current = learner.id == current_user.id
        if is_current:
            current_user_rank = rank

        entries.append(
            LeaderboardEntryOut(
                rank=rank,
                user_id=learner.id,
                username=learner.username,
                display_name=learner.display_name,
                avatar_color=learner.avatar_color,
                xp=learner.xp,
                streak_days=get_effective_streak(learner),
                is_current_user=is_current,
            )
        )

    if current_user_rank is None:
        ahead_count = (
            db.scalar(
                select(func.count(User.id)).where(
                    or_(
                        User.xp > current_user.xp,
                        and_(User.xp == current_user.xp, User.id < current_user.id),
                    )
                )
            )
            or 0
        )
        current_user_rank = ahead_count + 1

    return LeaderboardOut(entries=entries, current_user_rank=current_user_rank)


def get_user_achievements(db: Session, user: User) -> list[AchievementOut]:
    """Return every achievement with live tier progress, level, and unlock status."""
    all_achievements = list(db.scalars(select(Achievement).order_by(Achievement.id)))
    unlocked_rows = list(
        db.scalars(select(UserAchievement).where(UserAchievement.user_id == user.id))
    )
    unlocked_at_by_id = {row.achievement_id: row.unlocked_at for row in unlocked_rows}

    completed_lessons = (
        db.scalar(
            select(func.count(UserLessonProgress.id)).where(UserLessonProgress.user_id == user.id)
        )
        or 0
    )
    perfect_lessons = (
        db.scalar(
            select(func.count(UserLessonProgress.id)).where(
                UserLessonProgress.user_id == user.id,
                UserLessonProgress.best_score == 100,
            )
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
    rank = ahead_count + 1
    streak_metric = max(get_effective_streak(user), user.longest_streak)

    metrics_by_code = {
        "streak_3": streak_metric,
        "xp_100": user.xp,
        "first_lesson": 2 if rank <= 3 else (1 if completed_lessons >= 1 else 0),
        "lessons_5": completed_lessons,
        "perfect_lesson": perfect_lessons,
    }

    order_rank = {code: i for i, code in enumerate(_ACHIEVEMENT_ORDER)}
    ordered_achievements = sorted(all_achievements, key=lambda a: order_rank.get(a.code, 99))

    output: list[AchievementOut] = []
    for ach in ordered_achievements:
        metric = metrics_by_code.get(ach.code, 1 if ach.id in unlocked_at_by_id else 0)
        level, progress, target, tier_desc = _resolve_tier(ach.code, metric, ach.description)
        output.append(
            AchievementOut(
                id=ach.id,
                code=ach.code,
                title=ach.title,
                description=tier_desc,
                icon_name=ach.icon_name,
                unlocked=ach.id in unlocked_at_by_id,
                unlocked_at=unlocked_at_by_id.get(ach.id),
                level=level,
                progress=progress,
                target=target,
            )
        )

    return output
