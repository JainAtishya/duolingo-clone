"""HTTP endpoints for XP rankings and learner achievement status."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import User
from app.schemas import AchievementOut, LeaderboardOut
from app.services.leaderboard_service import get_leaderboard, get_user_achievements

router = APIRouter(prefix="/api", tags=["leaderboard"])


@router.get("/leaderboard", response_model=LeaderboardOut)
def read_leaderboard(
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> LeaderboardOut:
    """Bound page size to protect memory and query latency from unbounded client requests."""
    return get_leaderboard(db, user, limit=limit)


@router.get("/achievements", response_model=list[AchievementOut])
def read_achievements(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[AchievementOut]:
    return get_user_achievements(db, user)
