"""HTTP endpoints for learner profile, daily XP goals, heart refills, streak testing, and course switching."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import User
from app.schemas import (
    CourseSwitchRequest,
    DailyGoalUpdateRequest,
    HeartsRefillRequest,
    StreakSimulateRequest,
    UserProfileOut,
)
from app.services.user_service import (
    build_user_profile,
    refill_and_get_profile,
    set_daily_goal,
    simulate_streak_and_get_profile,
    switch_active_course,
)

router = APIRouter(prefix="/api/users", tags=["users"])


@router.get("/me", response_model=UserProfileOut)
def read_current_user(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> UserProfileOut:
    return build_user_profile(db, user)


@router.patch("/me/daily-goal", response_model=UserProfileOut)
def update_daily_goal(
    body: DailyGoalUpdateRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> UserProfileOut:
    return set_daily_goal(db, user, body.daily_xp_goal)


@router.post("/me/hearts/refill", response_model=UserProfileOut)
def refill_user_hearts(
    body: HeartsRefillRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> UserProfileOut:
    return refill_and_get_profile(db, user, body.method)


@router.post("/me/streak/simulate", response_model=UserProfileOut)
def simulate_user_streak(
    body: StreakSimulateRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> UserProfileOut:
    return simulate_streak_and_get_profile(db, user, body.days_ahead)


@router.put("/me/course", response_model=UserProfileOut)
def switch_course(
    body: CourseSwitchRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> UserProfileOut:
    return switch_active_course(db, user, body.course_id)
