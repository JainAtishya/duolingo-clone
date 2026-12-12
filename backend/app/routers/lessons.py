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
    prev_hearts = user.hearts
    detail = get_lesson_detail(db, user, lesson_id)
    if user.hearts != prev_hearts:
        db.commit()
    return detail


@router.post("/{lesson_id}/check", response_model=AnswerCheckResponse)
def check_answer(
    lesson_id: int,
    body: AnswerCheckRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> AnswerCheckResponse:
    prev_hearts = user.hearts
    result = check_exercise_answer(
        db,
        user,
        lesson_id,
        body.exercise_id,
        body.answer,
    )
    # Skip DB writes when the user answers correctly and hearts didn't change.
    if user.hearts != prev_hearts:
        db.commit()
    return result


@router.post("/{lesson_id}/complete", response_model=LessonCompleteResponse)
def finish_lesson(
    lesson_id: int,
    body: LessonCompleteRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> LessonCompleteResponse:
    result = complete_lesson(
        db,
        user,
        lesson_id,
        body.correct_count,
        body.total_count,
        simulated_date=body.simulated_date,
    )
    db.commit()
    return result
