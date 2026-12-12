"""HTTP endpoint exposing the learner's progressive unit -> skill -> lesson tree."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import User
from app.schemas import LearningPathOut
from app.services.path_service import get_learning_path

router = APIRouter(prefix="/api/path", tags=["path"])


@router.get("", response_model=LearningPathOut)
def read_learning_path(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> LearningPathOut:
    return get_learning_path(db, user)
