from datetime import datetime, timedelta, timezone

from app.config import settings
from app.exceptions import BadRequestError
from app.models import User


def _ensure_utc(dt: datetime) -> datetime:
    # SQLite returns naive datetimes even for timezone-aware columns.
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def refresh_hearts(user: User, now: datetime | None = None) -> int | None:
    """Apply lazy time-based heart regeneration and return seconds until next heart."""
    current_now = _ensure_utc(now) if now else datetime.now(timezone.utc)
    if user.hearts >= settings.max_hearts:
        return None

    regen_seconds = settings.heart_regen_minutes * 60
    updated_at = _ensure_utc(user.hearts_updated_at)
    elapsed_seconds = max(0, int((current_now - updated_at).total_seconds()))
    recovered = elapsed_seconds // regen_seconds

    if recovered > 0:
        user.hearts = min(settings.max_hearts, user.hearts + recovered)
        if user.hearts >= settings.max_hearts:
            user.hearts_updated_at = current_now
            return None
        # Advance by exact multiples so partial time toward the next heart is preserved.
        updated_at = updated_at + timedelta(seconds=recovered * regen_seconds)
        user.hearts_updated_at = updated_at

    remaining = regen_seconds - int((current_now - updated_at).total_seconds())
    return max(1, remaining)


def deduct_heart(user: User, now: datetime | None = None) -> int:
    """Deduct one heart after refreshing any earned regeneration, returning remaining hearts."""
    current_now = _ensure_utc(now) if now else datetime.now(timezone.utc)
    refresh_hearts(user, now=current_now)

    if user.hearts <= 0:
        return 0

    was_full = user.hearts >= settings.max_hearts
    user.hearts -= 1
    if was_full:
        user.hearts_updated_at = current_now

    return user.hearts


def refill_hearts(user: User, method: str, now: datetime | None = None) -> int | None:
    """Refill hearts using mocked gems or a practice action, returning next regen countdown."""
    current_now = _ensure_utc(now) if now else datetime.now(timezone.utc)
    refresh_hearts(user, now=current_now)

    if user.hearts >= settings.max_hearts:
        raise BadRequestError("Hearts are already full.")

    if method == "gems":
        cost = settings.heart_refill_gem_cost
        if user.gems < cost:
            raise BadRequestError(f"Not enough gems. Need {cost} gems to refill hearts.")
        user.gems -= cost
        user.hearts = settings.max_hearts
        user.hearts_updated_at = current_now
        return None

    if method == "practice":
        user.hearts = min(settings.max_hearts, user.hearts + 1)
        if user.hearts >= settings.max_hearts:
            user.hearts_updated_at = current_now
            return None
        return refresh_hearts(user, now=current_now)

    raise BadRequestError(f"Unsupported refill method: {method}")
