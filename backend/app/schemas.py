"""Flat Pydantic API contracts kept separate from ORM models so internal columns like answer_json never leak."""

from datetime import date, datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

ExerciseType = Literal["multiple_choice", "word_bank", "match_pairs", "fill_blank", "type_answer"]
SkillStatus = Literal["locked", "available", "completed"]
AnswerValue = str | list[str] | dict[str, str]


class CourseSummaryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    title: str
    language_code: str
    flag_emoji: str
    description: str
    is_active: bool


class AchievementOut(BaseModel):
    id: int
    code: str
    title: str
    description: str
    icon_name: str
    unlocked: bool
    unlocked_at: datetime | None = None
    level: int = 1
    progress: int = 0
    target: int = 1


class UserProfileOut(BaseModel):
    id: int
    username: str
    display_name: str
    avatar_color: str
    active_course_id: int | None
    xp: int
    gems: int
    hearts: int
    max_hearts: int
    next_heart_in_seconds: int | None
    streak_days: int
    longest_streak: int
    last_activity_date: date | None
    daily_xp_goal: int
    daily_xp_today: int
    completed_lessons_count: int
    achievements_count: int
    joined_at: datetime
    current_league: str
    top_3_finishes: int


class DailyGoalUpdateRequest(BaseModel):
    daily_xp_goal: int = Field(ge=10, le=200)


class HeartsRefillRequest(BaseModel):
    method: Literal["gems", "practice"]


class StreakSimulateRequest(BaseModel):
    days_ahead: int = Field(default=1, ge=0, le=30)


class CourseSwitchRequest(BaseModel):
    course_id: int


class LessonNodeOut(BaseModel):
    id: int
    title: str
    lesson_number: int
    xp_reward: int
    is_completed: bool
    best_score: int | None = None
    is_locked: bool


class SkillNodeOut(BaseModel):
    id: int
    title: str
    description: str
    icon_name: str
    order_index: int
    status: SkillStatus
    completed_lessons: int
    total_lessons: int
    crowns: int
    lessons: list[LessonNodeOut]


class UnitOut(BaseModel):
    id: int
    title: str
    description: str
    order_index: int
    color_hex: str
    skills: list[SkillNodeOut]


class LearningPathOut(BaseModel):
    course: CourseSummaryOut
    available_courses: list[CourseSummaryOut]
    units: list[UnitOut]


class ExerciseOut(BaseModel):
    """Public exercise payload excluding answer_json so solutions are never sent to the browser."""

    id: int
    order_index: int
    exercise_type: ExerciseType
    instruction: str
    prompt: str
    audio_text: str | None = None
    hint: str | None = None
    payload: dict[str, Any]


class LessonDetailOut(BaseModel):
    id: int
    skill_id: int
    skill_title: str
    title: str
    lesson_number: int
    xp_reward: int
    language_code: str
    exercises: list[ExerciseOut]


class AnswerCheckRequest(BaseModel):
    exercise_id: int
    answer: AnswerValue


class AnswerCheckResponse(BaseModel):
    exercise_id: int
    is_correct: bool
    correct_answer: AnswerValue
    hearts_remaining: int
    out_of_hearts: bool


class LessonCompleteRequest(BaseModel):
    """Lightweight summary payload; strict anti-cheat can later swap in a server-side lesson_sessions table."""

    correct_count: int = Field(ge=0)
    total_count: int = Field(gt=0)
    simulated_date: date | None = None


class LessonCompleteResponse(BaseModel):
    lesson_id: int
    xp_earned: int
    total_xp: int
    gems_earned: int
    total_gems: int
    streak_days: int
    daily_xp_today: int
    daily_xp_goal: int
    accuracy: int
    newly_unlocked_achievements: list[AchievementOut]


class LeaderboardEntryOut(BaseModel):
    rank: int
    user_id: int
    username: str
    display_name: str
    avatar_color: str
    xp: int
    streak_days: int
    is_current_user: bool


class LeaderboardOut(BaseModel):
    entries: list[LeaderboardEntryOut]
    current_user_rank: int
