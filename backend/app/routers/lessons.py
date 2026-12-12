"""HTTP endpoints for loading lessons, checking answers, and completing lessons."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import User
from app.schemas import (
    AnswerCheckRequest,
    AnswerCheckResponse,
    LessonCompleteRequest,
    LessonCompleteResponse,
    LessonDetailOut,
)
from app.services.lesson_service import (
    check_exercise_answer,
    complete_lesson,
    get_lesson_detail,
)

router = APIRouter(prefix="/api/lessons", tags=["lessons"])


@router.get("/{lesson_id}", response_model=LessonDetailOut)
def read_lesson(
    lesson_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> LessonDetailOut:
    return get_lesson_detail(db, user, lesson_id)


@router.post("/{lesson_id}/check", response_model=AnswerCheckResponse)
def check_answer(
    lesson_id: int,
    body: AnswerCheckRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> AnswerCheckResponse:
    return check_exercise_answer(
        db,
        user,
        lesson_id,
        body.exercise_id,
        body.answer,
    )


@router.post("/{lesson_id}/complete", response_model=LessonCompleteResponse)
def finish_lesson(
    lesson_id: int,
    body: LessonCompleteRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> LessonCompleteResponse:
    return complete_lesson(
        db,
        user,
        lesson_id,
        body.correct_count,
        body.total_count,
        simulated_date=body.simulated_date,
    )
