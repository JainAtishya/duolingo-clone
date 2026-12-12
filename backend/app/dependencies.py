"""Shared FastAPI dependencies for resolving the active learner per request."""

from fastapi import Depends
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.exceptions import NotFoundError
from app.models import User


def get_current_user(db: Session = Depends(get_db)) -> User:
    """Resolve the active learner; centralizes auth so JWT can slot in here later."""
    user = db.get(User, settings.default_user_id)
    if user is None:
        raise NotFoundError("Default learner account not found.")
    return user
