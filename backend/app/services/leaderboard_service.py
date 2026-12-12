from sqlalchemy import and_, func, or_, select
from sqlalchemy.orm import Session

from app.models import Achievement, User, UserAchievement
from app.schemas import AchievementOut, LeaderboardEntryOut, LeaderboardOut
from app.services.streak_service import get_effective_streak


def get_leaderboard(db: Session, current_user: User, limit: int = 20) -> LeaderboardOut:
    """Return top learners ranked by XP and resolve the active learner's exact rank."""
    # Tie-break by id for deterministic ranks; at multi-million scale this moves to Redis Sorted Sets.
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
    """Return every achievement with unlock status and timestamp for the active learner."""
    all_achievements = list(db.scalars(select(Achievement).order_by(Achievement.id)))
    unlocked_rows = list(
        db.scalars(select(UserAchievement).where(UserAchievement.user_id == user.id))
    )
    unlocked_at_by_id = {row.achievement_id: row.unlocked_at for row in unlocked_rows}

    return [
        AchievementOut(
            id=ach.id,
            code=ach.code,
            title=ach.title,
            description=ach.description,
            icon_name=ach.icon_name,
            unlocked=ach.id in unlocked_at_by_id,
            unlocked_at=unlocked_at_by_id.get(ach.id),
        )
        for ach in all_achievements
    ]
