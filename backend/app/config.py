"""Application configuration and centralized gamification constants."""

from dataclasses import dataclass
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_DB_URL = f"sqlite:///{(BASE_DIR / 'duolingo.db').as_posix()}"


def _parse_cors_origins(raw: str) -> tuple[str, ...]:
    return tuple(
        origin.strip().rstrip("/") for origin in raw.split(",") if origin.strip().rstrip("/")
    )


@dataclass(frozen=True)
class Settings:
    """Immutable app config; BASE_DIR anchors SQLite paths so CWD never creates duplicate DBs."""

    app_name: str = "Duolingo Clone API"
    database_url: str = os.getenv("DATABASE_URL", DEFAULT_DB_URL)
    cors_origins: tuple[str, ...] = _parse_cors_origins(
        os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
    )

    max_hearts: int = 5
    heart_regen_minutes: int = 30
    heart_refill_gem_cost: int = 50
    default_daily_xp_goal: int = 30
    default_user_id: int = 1
    silver_league_xp_threshold: int = 300


settings = Settings()
