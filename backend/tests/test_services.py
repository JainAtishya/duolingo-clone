"""Unit tests verifying heart regeneration, streak rules, skill unlocking, and all 5 exercise graders."""

from datetime import date, datetime, timedelta, timezone

import pytest
from sqlalchemy import create_engine, event
from sqlalchemy.orm import Session

from app.config import _parse_cors_origins
from app.database import Base
from app.exceptions import BadRequestError, ForbiddenError
from app.models import Achievement, Course, Exercise, Lesson, Skill, Unit, User
from app.services.hearts_service import deduct_heart, refill_hearts, refresh_hearts
from app.services.leaderboard_service import get_user_rank
from app.services.lesson_service import check_exercise_answer, complete_lesson, get_lesson_detail
from app.services.path_service import get_learning_path, is_lesson_unlocked
from app.services.streak_service import (
    get_effective_daily_xp,
    get_effective_streak,
    record_daily_activity,
    simulate_streak_day,
)


@pytest.fixture
def db_session() -> Session:
    engine = create_engine("sqlite:///:memory:")

    @event.listens_for(engine, "connect")
    def _enable_fk(dbapi_conn, _record) -> None:
        cursor = dbapi_conn.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    Base.metadata.create_all(engine)
    session = Session(engine)
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


def _seed_sample_course(db: Session) -> tuple[User, Lesson, Lesson, Lesson]:
    course = Course(slug="french", title="French", language_code="fr-FR", flag_emoji="FR")
    unit = Unit(course=course, title="Unit 1", order_index=1)
    skill_1 = Skill(unit=unit, title="Basics 1", order_index=1)
    skill_2 = Skill(unit=unit, title="Greetings", order_index=2)

    lesson_1 = Lesson(skill=skill_1, title="Lesson 1", lesson_number=1, xp_reward=15)
    lesson_2 = Lesson(skill=skill_1, title="Lesson 2", lesson_number=2, xp_reward=15)
    lesson_3 = Lesson(skill=skill_2, title="Lesson 1", lesson_number=1, xp_reward=20)

    exercises = [
        Exercise(
            lesson=lesson_1,
            order_index=1,
            exercise_type="multiple_choice",
            instruction="Choose the translation",
            prompt="the cat",
            payload_json={"choices": ["le chat", "le chien"]},
            answer_json={"correct": "le chat"},
        ),
        Exercise(
            lesson=lesson_1,
            order_index=2,
            exercise_type="fill_blank",
            instruction="Fill in the blank",
            prompt="Je ____ un croissant.",
            payload_json={"choices": ["mange", "suis"]},
            answer_json={"correct": "mange"},
        ),
        Exercise(
            lesson=lesson_1,
            order_index=3,
            exercise_type="word_bank",
            instruction="Translate using word bank",
            prompt="I am Paul",
            payload_json={"words": ["Je", "suis", "Paul", "chat"]},
            answer_json={"correct": ["Je", "suis", "Paul"]},
        ),
        Exercise(
            lesson=lesson_1,
            order_index=4,
            exercise_type="match_pairs",
            instruction="Tap matching pairs",
            prompt="Match French and English",
            payload_json={"left_items": ["chat", "eau"], "right_items": ["water", "cat"]},
            answer_json={"pairs": {"chat": "cat", "eau": "water"}},
        ),
        Exercise(
            lesson=lesson_1,
            order_index=5,
            exercise_type="type_answer",
            instruction="Type in French",
            prompt="a boy",
            payload_json={"placeholder": "Type in French..."},
            answer_json={"accepted": ["un garçon"]},
        ),
    ]

    user = User(username="learner", display_name="Learner", gems=100, hearts=5)
    achievements = [
        Achievement(code="first_lesson", title="First Steps", description="Finish 1 lesson", icon_name="star"),
        Achievement(code="perfect_lesson", title="Perfectionist", description="100% score", icon_name="crown"),
        Achievement(code="streak_3", title="On Fire", description="3-day streak", icon_name="flame"),
    ]

    db.add_all([course, user, *exercises, *achievements])
    db.commit()
    user.active_course_id = course.id
    db.commit()
    return user, lesson_1, lesson_2, lesson_3


def test_lazy_heart_regen_preserves_partial_minutes() -> None:
    t0 = datetime(2026, 12, 12, 12, 0, tzinfo=timezone.utc)
    user = User(username="u1", display_name="U1", hearts=3, hearts_updated_at=t0)

    remaining = refresh_hearts(user, now=t0 + timedelta(minutes=45))
    assert user.hearts == 4
    assert remaining == 900

    remaining_full = refresh_hearts(user, now=t0 + timedelta(minutes=65))
    assert user.hearts == 5
    assert remaining_full is None


def test_heart_deduction_and_refill_rules() -> None:
    t0 = datetime(2026, 12, 12, 12, 0, tzinfo=timezone.utc)
    user = User(username="u2", display_name="U2", hearts=1, gems=40, hearts_updated_at=t0)

    assert deduct_heart(user, now=t0) == 0
    assert deduct_heart(user, now=t0) == 0

    with pytest.raises(BadRequestError, match="Not enough gems"):
        refill_hearts(user, method="gems", now=t0)

    refill_hearts(user, method="practice", now=t0)
    assert user.hearts == 1

    user.gems = 60
    assert refill_hearts(user, method="gems", now=t0) is None
    assert user.hearts == 5
    assert user.gems == 10


def test_streak_increments_resets_and_lazy_reads() -> None:
    d1 = date(2026, 12, 10)
    user = User(username="u3", display_name="U3", xp=0, daily_xp_today=0, streak_days=0, longest_streak=0)

    assert record_daily_activity(user, xp_earned=15, activity_date=d1) == 1
    assert record_daily_activity(user, xp_earned=15, activity_date=d1) == 1
    assert user.daily_xp_today == 30

    assert record_daily_activity(user, xp_earned=20, activity_date=d1 + timedelta(days=1)) == 2
    assert user.daily_xp_today == 20

    assert simulate_streak_day(user, days_ahead=1) == 3
    assert user.longest_streak == 3

    assert record_daily_activity(user, xp_earned=10, activity_date=d1 + timedelta(days=4)) == 1
    assert user.longest_streak == 3

    assert get_effective_daily_xp(user, today=d1 + timedelta(days=6)) == 0
    assert get_effective_streak(user, today=d1 + timedelta(days=6)) == 0


def test_learning_path_unlock_progression(db_session: Session) -> None:
    user, lesson_1, lesson_2, lesson_3 = _seed_sample_course(db_session)

    path_initial = get_learning_path(db_session, user)
    skills = path_initial.units[0].skills
    assert skills[0].status == "available"
    assert skills[1].status == "locked"
    assert is_lesson_unlocked(db_session, user, lesson_1.id) is True
    assert is_lesson_unlocked(db_session, user, lesson_2.id) is False
    assert is_lesson_unlocked(db_session, user, lesson_3.id) is False

    complete_lesson(db_session, user, lesson_1.id, correct_count=5, total_count=5)
    assert is_lesson_unlocked(db_session, user, lesson_2.id) is True
    assert is_lesson_unlocked(db_session, user, lesson_3.id) is False

    complete_lesson(db_session, user, lesson_2.id, correct_count=5, total_count=5)
    path_after = get_learning_path(db_session, user)
    assert path_after.units[0].skills[0].status == "completed"
    assert path_after.units[0].skills[0].crowns == 1
    assert path_after.units[0].skills[1].status == "available"
    assert is_lesson_unlocked(db_session, user, lesson_3.id) is True


def test_lesson_loop_all_exercise_types_and_replay(db_session: Session) -> None:
    user, lesson_1, _, lesson_3 = _seed_sample_course(db_session)

    with pytest.raises(ForbiddenError):
        get_lesson_detail(db_session, user, lesson_3.id)

    detail = get_lesson_detail(db_session, user, lesson_1.id)
    assert len(detail.exercises) == 5

    ex_mcq, ex_blank, ex_bank, ex_match, ex_type = detail.exercises

    assert check_exercise_answer(db_session, user, lesson_1.id, ex_mcq.id, "le chat").is_correct is True
    assert check_exercise_answer(db_session, user, lesson_1.id, ex_blank.id, "mange").is_correct is True
    assert check_exercise_answer(db_session, user, lesson_1.id, ex_bank.id, ["Je", "suis", "Paul"]).is_correct is True
    assert check_exercise_answer(db_session, user, lesson_1.id, ex_match.id, {"left": "chat", "right": "cat"}).is_correct is True
    assert check_exercise_answer(db_session, user, lesson_1.id, ex_match.id, {"chat": "cat", "eau": "water"}).is_correct is True
    assert check_exercise_answer(db_session, user, lesson_1.id, ex_type.id, "un garcon!").is_correct is True

    wrong = check_exercise_answer(db_session, user, lesson_1.id, ex_mcq.id, "le chien")
    assert wrong.is_correct is False
    assert wrong.hearts_remaining == 4

    first = complete_lesson(db_session, user, lesson_1.id, correct_count=5, total_count=5)
    assert first.xp_earned == 15
    assert first.gems_earned == 10
    assert {a.code for a in first.newly_unlocked_achievements} == {"first_lesson", "perfect_lesson"}

    replay = complete_lesson(db_session, user, lesson_1.id, correct_count=5, total_count=5)
    assert replay.xp_earned == 7
    assert replay.newly_unlocked_achievements == []


def test_get_user_rank_tie_breaking_and_cors_parsing(db_session: Session) -> None:
    u1 = User(username="u_top", display_name="Top", xp=200)
    u2 = User(username="u_tie_a", display_name="TieA", xp=100)
    u3 = User(username="u_tie_b", display_name="TieB", xp=100)
    db_session.add_all([u1, u2, u3])
    db_session.commit()

    assert get_user_rank(db_session, u1) == 1
    assert get_user_rank(db_session, u2) == 2
    assert get_user_rank(db_session, u3) == 3

    parsed = _parse_cors_origins(" https://app.vercel.app/ , http://localhost:3000/ ")
    assert parsed == ("https://app.vercel.app", "http://localhost:3000")


def test_second_course_lesson_unlocks_and_completes_even_if_active_course_differs(
    db_session: Session,
) -> None:
    user, _, _, _ = _seed_sample_course(db_session)
    de_course = Course(slug="german", title="German", language_code="de-DE", flag_emoji="DE")
    de_unit = Unit(course=de_course, title="German 1", order_index=1)
    de_skill = Skill(unit=de_unit, title="German Basics", order_index=1)
    de_lesson_1 = Lesson(skill=de_skill, title="L1", lesson_number=1, xp_reward=15)
    de_lesson_2 = Lesson(skill=de_skill, title="L2", lesson_number=2, xp_reward=15)
    db_session.add_all([de_course, de_unit, de_skill, de_lesson_1, de_lesson_2])
    db_session.commit()

    # Keep active_course_id on French while opening & finishing German Lesson 1.
    assert is_lesson_unlocked(db_session, user, de_lesson_1.id) is True
    assert is_lesson_unlocked(db_session, user, de_lesson_2.id) is False
    complete_lesson(db_session, user, de_lesson_1.id, correct_count=5, total_count=5)
    assert user.active_course_id == de_course.id
    assert is_lesson_unlocked(db_session, user, de_lesson_2.id) is True
