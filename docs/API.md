# API Reference

Base URL (local): `http://127.0.0.1:8000`
Interactive docs (try every endpoint in the browser): `/docs`
Format: JSON requests and responses. No authentication: every request acts as the demo learner `alex_learner` (user id 1).

The examples below were captured from the running backend with a freshly seeded database.

## Conventions

**Errors** always have this shape:

```json
{ "detail": "Complete earlier lessons to unlock this lesson." }
```

| Status | Meaning | Example |
|---|---|---|
| 400 | A game rule was broken | Out of hearts, hearts already full, not enough gems |
| 403 | Action not allowed yet | Lesson is still locked |
| 404 | Not found | Unknown lesson, exercise or course |
| 422 | Request body or query is malformed | `method` is not `gems` or `practice` (FastAPI returns a list in `detail`) |

**Answer values** used by `check` can be:

| Exercise type | `answer` format |
|---|---|
| multiple_choice, fill_blank, type_answer | a string, `"The cat"` |
| word_bank | an array of strings in order, `["C'est", "un", "chien"]` |
| match_pairs (one pair at a time) | an object, `{"left": "le chat", "right": "the cat"}` |
| match_pairs (all pairs at once) | an object mapping every left item to its right item |

---

## Health

### `GET /health` and `HEAD /health`
Returns `{"status": "ok"}`. Does not touch the database. Used for uptime monitoring.

---

## Users

### `GET /api/users/me`
Returns the learner profile and live stats. Regenerates hearts if enough time has passed.

```json
{
  "id": 1,
  "username": "alex_learner",
  "display_name": "Alex (You)",
  "avatar_color": "#58CC02",
  "active_course_id": 1,
  "xp": 65,
  "gems": 130,
  "hearts": 5,
  "max_hearts": 5,
  "next_heart_in_seconds": null,
  "streak_days": 3,
  "longest_streak": 3,
  "last_activity_date": "2026-12-13",
  "daily_xp_goal": 30,
  "daily_xp_today": 15,
  "completed_lessons_count": 3,
  "achievements_count": 3,
  "joined_at": "2026-12-13T13:14:42.704139",
  "current_league": "Bronze",
  "top_3_finishes": 0
}
```

`next_heart_in_seconds` is the countdown to the next heart, or `null` when hearts are full.

### `PATCH /api/users/me/daily-goal`
Body: `{"daily_xp_goal": 30}` where the value is 10 to 200. Returns the profile.

### `POST /api/users/me/hearts/refill`
Body: `{"method": "gems"}` or `{"method": "practice"}`.

| Method | Effect |
|---|---|
| `gems` | Costs 50 gems and restores all hearts |
| `practice` | Adds 1 heart |

Errors: 400 `Hearts are already full.` or `Not enough gems. Need 50 gems to refill hearts.` Returns the updated profile.

### `POST /api/users/me/streak/simulate`
Testing helper. Body: `{"days_ahead": 1}` where the value is 0 to 30. Moves the last-activity date forward from the learner's latest activity and recomputes the streak (`0` changes nothing, `1` extends the streak by a day, `2` or more skips a day, so the streak restarts at 1). Returns the profile.

### `PUT /api/users/me/course`
Body: `{"course_id": 2}`. Switches the active course. 404 if the course does not exist or is inactive. Returns the profile.

---

## Learning path

### `GET /api/path`
Returns the active course, all available courses, and the full tree with states.

```json
{
  "course": { "id": 1, "slug": "french", "title": "French", "language_code": "fr-FR", "flag_emoji": "🇫🇷", "description": "...", "is_active": true },
  "available_courses": [ "..." ],
  "units": [
    {
      "id": 1,
      "title": "Unit 1: Foundations & Greetings",
      "order_index": 1,
      "color_hex": "#58CC02",
      "skills": [
        {
          "id": 1,
          "title": "Greetings",
          "status": "completed",
          "completed_lessons": 2,
          "total_lessons": 2,
          "crowns": 1,
          "lessons": [
            { "id": 1, "title": "...", "lesson_number": 1, "xp_reward": 15, "is_completed": true, "best_score": 100, "is_locked": false }
          ]
        }
      ]
    }
  ]
}
```

`status` is `completed`, `available` or `locked`.

---

## Lessons

### `GET /api/lessons/{lesson_id}`
Returns the lesson with its exercises. **Solutions are not included.**

```json
{
  "id": 4,
  "skill_id": 2,
  "skill_title": "People & Basics",
  "title": "Pets & Articles",
  "lesson_number": 2,
  "xp_reward": 15,
  "language_code": "fr-FR",
  "exercises": [
    {
      "id": 16,
      "order_index": 1,
      "exercise_type": "multiple_choice",
      "instruction": "Select the correct translation",
      "prompt": "Le chat",
      "audio_text": "Le chat",
      "hint": null,
      "payload": { "choices": ["The dog", "The cat", "The apple", "The bread"] }
    }
  ]
}
```

Errors: 404 lesson not found; 403 `Complete earlier lessons to unlock this lesson.`; 400 `You are out of hearts. Refill or practice to continue.`

### `POST /api/lessons/{lesson_id}/check`
Grades one exercise (or one pair of a match exercise).

Request:

```json
{ "exercise_id": 16, "answer": "zzz" }
```

Response:

```json
{
  "exercise_id": 16,
  "is_correct": false,
  "correct_answer": "The cat",
  "hearts_remaining": 4,
  "out_of_hearts": false
}
```

A wrong answer costs one heart. Text comparison ignores accents, letter case and punctuation. Errors: 404 if the exercise is not in this lesson; 400 `You are out of hearts.`

### `POST /api/lessons/{lesson_id}/complete`
Finishes a lesson in one transaction: saves progress, adds XP and gems, updates streak and daily goal, unlocks achievements.

Request:

```json
{ "correct_count": 5, "total_count": 5 }
```

Response:

```json
{
  "lesson_id": 4,
  "xp_earned": 15,
  "total_xp": 80,
  "gems_earned": 10,
  "total_gems": 140,
  "streak_days": 3,
  "daily_xp_today": 30,
  "daily_xp_goal": 30,
  "accuracy": 100,
  "newly_unlocked_achievements": []
}
```

Rules: first completion earns the lesson's `xp_reward` and 10 gems; a replay earns half (minimum 5 XP) and 5 gems. `total_count` is limited to the lesson's real number of exercises, and `correct_count` to `total_count`. Errors: 404, 403 locked, 400 when hearts are 0.

---

## Leaderboard and achievements

### `GET /api/leaderboard?limit=20`
`limit` is 1 to 100. Ranked by total XP, ties broken by lower user id.

```json
{
  "entries": [
    { "rank": 1, "user_id": 2, "username": "marie_paris", "display_name": "Marie L.", "avatar_color": "#CE82FF", "xp": 340, "streak_days": 12, "is_current_user": false }
  ],
  "current_user_rank": 5
}
```

### `GET /api/achievements`
All five badges with tier progress.

```json
[
  {
    "id": 1,
    "code": "streak_3",
    "title": "Wildfire",
    "description": "Reach a 14 day streak",
    "icon_name": "flame",
    "unlocked": true,
    "unlocked_at": "2026-12-13T13:14:42.705627",
    "level": 2,
    "progress": 3,
    "target": 14
  }
]
```

`description`, `level`, `progress` and `target` describe the learner's current tier of that badge.

| Badge (code) | Unlock rule | Tiers |
|---|---|---|
| Wildfire (`streak_3`) | Streak of 3 days | 3, 14, 30 day streak |
| Sage (`xp_100`) | 100 total XP | 100, 250, 500 XP |
| Champion (`first_lesson`) | First lesson completed | 1 lesson, then Top 3 in the league |
| Scholar (`lessons_5`) | 5 lessons completed | 5, 15, 32 lessons |
| Sharpshooter (`perfect_lesson`) | A lesson finished with 100% accuracy | 1, 5, 15 perfect lessons |

---

## Quick test with curl

```bash
curl http://127.0.0.1:8000/api/users/me
curl http://127.0.0.1:8000/api/path
curl -X POST http://127.0.0.1:8000/api/lessons/4/check \
  -H "Content-Type: application/json" \
  -d '{"exercise_id": 16, "answer": "The cat"}'
```

Lesson ids and exercise ids are database ids; read them from `GET /api/path` and `GET /api/lessons/{id}`.
