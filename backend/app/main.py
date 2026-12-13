"""FastAPI entrypoint wiring startup DB seeding, CORS middleware, error handlers, and routers."""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app import models  # noqa: F401 - register SQLAlchemy models before create_all()
from app.config import settings
from app.database import Base, SessionLocal, engine
from app.exceptions import AppError
from app.routers import leaderboard, lessons, path, users
from app.seed import seed_database


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_database(db)
    yield
    engine.dispose()


app = FastAPI(title=settings.app_name, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(AppError)
def handle_app_error(_request: Request, exc: AppError) -> JSONResponse:
    """Translate service-layer AppError exceptions globally so routers stay free of try/except."""
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail})


@app.api_route("/health", methods=["GET", "HEAD"], tags=["health"])
async def health_check() -> dict[str, str]:
    """Run directly on the event loop without SQLite I/O; includes HEAD for UptimeRobot probes."""
    return {"status": "ok"}


app.include_router(users.router)
app.include_router(path.router)
app.include_router(lessons.router)
app.include_router(leaderboard.router)
