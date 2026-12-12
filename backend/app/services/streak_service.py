"""Daily XP goal and streak business rules with lazy calendar-date resets."""

from datetime import date, datetime, timedelta, timezone

from app.models import User


def _utc_today() -> date:
    return datetime.now(timezone.utc).date()


def get_effective_daily_xp(user: User, today: date | None = None) -> int:
    """Return today's XP without needing a midnight cron job to reset stale totals."""
    current_day = today or _utc_today()
    if user.daily_xp_date != current_day:
        return 0
    return user.daily_xp_today


def get_effective_streak(user: User, today: date | None = None) -> int:
    """Return active streak count, treating streaks older than yesterday as expired."""
    if user.last_activity_date is None:
        return 0

    current_day = today or _utc_today()
    if (current_day - user.last_activity_date).days > 1:
        return 0
    return user.streak_days


def record_daily_activity(
    user: User,
    xp_earned: int,
    activity_date: date | None = None,
) -> int:
    """Award XP, update today's goal, and update streaks while guarding against real dates after simulated future dates."""
    current_day = activity_date or _utc_today()
    safe_xp = max(0, xp_earned)
    user.xp += safe_xp

    if user.daily_xp_date == current_day:
        user.daily_xp_today += safe_xp
    else:
        user.daily_xp_today = safe_xp
        user.daily_xp_date = current_day

    if user.last_activity_date is not None and current_day < user.last_activity_date:
        return user.streak_days

    if user.last_activity_date is None:
        user.streak_days = 1
    elif current_day == user.last_activity_date:
        user.streak_days = max(1, user.streak_days)
    elif current_day == user.last_activity_date + timedelta(days=1):
        user.streak_days += 1
    else:
        user.streak_days = 1

    user.last_activity_date = current_day
    user.longest_streak = max(user.longest_streak, user.streak_days)
    return user.streak_days


def simulate_streak_day(user: User, days_ahead: int = 1) -> int:
    """Advance activity by N days from the user's latest activity to test streak transitions."""
    base_date = user.last_activity_date or _utc_today()
    target_date = base_date + timedelta(days=days_ahead)
    return record_daily_activity(user, xp_earned=0, activity_date=target_date)
