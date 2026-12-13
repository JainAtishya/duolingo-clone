"""HTTP integration tests overriding get_db with a per-test temp SQLite file instead of dev duolingo.db."""

from pathlib import Path

from fastapi.testclient import TestClient
import pytest
from sqlalchemy import create_engine, event
from sqlalchemy.orm import Session, sessionmaker

from app.database import Base, get_db
from app.main import app
from app.seed import seed_database


@pytest.fixture
def client(tmp_path: Path) -> TestClient:
    """Use a temp file DB so worker threads share one SQLite state and override get_db cleanly."""
    db_path = (tmp_path / "test_api.db").as_posix()
    test_engine = create_engine(f"sqlite:///{db_path}", connect_args={"check_same_thread": False})

    @event.listens_for(test_engine, "connect")
    def _enable_fk(dbapi_conn, _record) -> None:
        cursor = dbapi_conn.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    Base.metadata.create_all(bind=test_engine)
    TestingSessionLocal = sessionmaker(bind=test_engine, autocommit=False, autoflush=False, expire_on_commit=False)

    with TestingSessionLocal() as db:
        seed_database(db)

    def _override_get_db():
        db: Session = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = _override_get_db
    try:
        yield TestClient(app)
    finally:
        app.dependency_overrides.clear()
        test_engine.dispose()


def test_health_and_initial_state(client: TestClient) -> None:
    assert client.get("/health").json() == {"status": "ok"}
    assert client.head("/health").status_code == 200

    me = client.get("/api/users/me")
    assert me.status_code == 200
    profile = me.json()
    assert profile["xp"] == 65
    assert profile["hearts"] == 5
    assert profile["streak_days"] == 3

    path = client.get("/api/path").json()
    assert path["course"]["slug"] == "french"
    assert len(path["available_courses"]) == 2
    unit_1_skills = path["units"][0]["skills"]
    assert unit_1_skills[0]["status"] == "completed"
    assert unit_1_skills[1]["status"] == "available"

    leaderboard = client.get("/api/leaderboard").json()
    assert leaderboard["current_user_rank"] == 5

    achievements = client.get("/api/achievements").json()
    assert len(achievements) == 5
    streak_ach = next(a for a in achievements if a["code"] == "streak_3")
    assert streak_ach["unlocked"] is True
    assert streak_ach["level"] == 2
    assert streak_ach["progress"] == 3
    assert streak_ach["target"] == 14


def test_full_lesson_http_flow_unlocks_next_unit(client: TestClient) -> None:
    path = client.get("/api/path").json()
    available_skill = path["units"][0]["skills"][1]
    next_lesson = next(lesson for lesson in available_skill["lessons"] if not lesson["is_completed"])

    lesson_res = client.get(f"/api/lessons/{next_lesson['id']}")
    assert lesson_res.status_code == 200
    exercises = lesson_res.json()["exercises"]
    assert len(exercises) == 5
    assert all("answer_json" not in ex for ex in exercises)

    wrong = client.post(
        f"/api/lessons/{next_lesson['id']}/check",
        json={"exercise_id": exercises[0]["id"], "answer": "wrong answer"},
    )
    assert wrong.status_code == 200
    assert wrong.json()["is_correct"] is False
    assert wrong.json()["hearts_remaining"] == 4

    assert client.get("/api/users/me").json()["hearts"] == 4

    complete = client.post(
        f"/api/lessons/{next_lesson['id']}/complete",
        json={"correct_count": 4, "total_count": 5},
    )
    assert complete.status_code == 200
    assert complete.json()["xp_earned"] == 15
    assert complete.json()["total_xp"] == 80

    updated_path = client.get("/api/path").json()
    assert updated_path["units"][0]["skills"][1]["status"] == "completed"
    assert updated_path["units"][0]["skills"][1]["crowns"] == 1
    assert updated_path["units"][0]["skills"][2]["status"] == "available"


def test_global_errors_gamification_and_course_switch(client: TestClient) -> None:
    path = client.get("/api/path").json()
    locked_lesson_id = path["units"][1]["skills"][0]["lessons"][0]["id"]

    assert client.get(f"/api/lessons/{locked_lesson_id}").status_code == 403
    assert client.get("/api/lessons/99999").status_code == 404
    assert client.post("/api/users/me/hearts/refill", json={"method": "gems"}).status_code == 400
    assert client.patch("/api/users/me/daily-goal", json={"daily_xp_goal": 5}).status_code == 422

    goal_res = client.patch("/api/users/me/daily-goal", json={"daily_xp_goal": 50})
    assert goal_res.status_code == 200
    assert goal_res.json()["daily_xp_goal"] == 50

    sim_res = client.post("/api/users/me/streak/simulate", json={"days_ahead": 1})
    assert sim_res.status_code == 200
    assert sim_res.json()["streak_days"] == 4

    german_course = next(c for c in path["available_courses"] if c["slug"] == "german")
    switch_res = client.put("/api/users/me/course", json={"course_id": german_course["id"]})
    assert switch_res.status_code == 200
    assert client.get("/api/path").json()["course"]["slug"] == "german"
