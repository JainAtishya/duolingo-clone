# Database Design

Database engine: **SQLite** (WAL journal mode, foreign keys enforced). Models are defined in `backend/app/models.py` with SQLAlchemy 2.0. Tables are created on startup with `create_all`.

## 1. Entity relationship diagram

```mermaid
erDiagram
    COURSES ||--o{ UNITS : contains
    UNITS ||--o{ SKILLS : contains
    SKILLS ||--o{ LESSONS : contains
    LESSONS ||--o{ EXERCISES : contains
    USERS ||--o{ USER_LESSON_PROGRESS : completes
    LESSONS ||--o{ USER_LESSON_PROGRESS : "completed as"
    USERS ||--o{ USER_ACHIEVEMENTS : unlocks
    ACHIEVEMENTS ||--o{ USER_ACHIEVEMENTS : "unlocked as"
    COURSES ||--o{ USERS : "active course of"

    COURSES {
        int id PK
        string slug UK
        string title
        string language_code
        string flag_emoji
        text description
        bool is_active
    }
    UNITS {
        int id PK
        int course_id FK
        string title
        text description
        int order_index
        string color_hex
    }
    SKILLS {
        int id PK
        int unit_id FK
        string title
        text description
        string icon_name
        int order_index
    }
    LESSONS {
        int id PK
        int skill_id FK
        string title
        int lesson_number
        int xp_reward
    }
    EXERCISES {
        int id PK
        int lesson_id FK
        int order_index
        string exercise_type
        string instruction
        text prompt
        text audio_text
        text hint
        json payload_json
        json answer_json
    }
    USERS {
        int id PK
        string username UK
        string display_name
        string avatar_color
        int active_course_id FK
        int xp
        int gems
        int hearts
        datetime hearts_updated_at
        int streak_days
        int longest_streak
        date last_activity_date
        int daily_xp_goal
        int daily_xp_today
        date daily_xp_date
        datetime created_at
    }
    USER_LESSON_PROGRESS {
        int id PK
        int user_id FK
        int lesson_id FK
        datetime completed_at
        int best_score
        int attempts
    }
    ACHIEVEMENTS {
        int id PK
        string code UK
        string title
        string description
        string icon_name
    }
    USER_ACHIEVEMENTS {
        int id PK
        int user_id FK
        int achievement_id FK
        datetime unlocked_at
    }
```

## 2. Two groups of tables

**Content (the same for everybody, filled by the seeder):** `courses`, `units`, `skills`, `lessons`, `exercises`.

**Learner data (changes as people use the app):** `users`, `user_lesson_progress`, `user_achievements`. The `achievements` table is a catalog of badge definitions.

## 3. Table reference

### courses
| Column | Notes |
|---|---|
| `slug` | Unique, URL-friendly name such as `french` |
| `language_code` | Used for text-to-speech (for example `fr-FR`) |
| `is_active` | Inactive courses are hidden from course switching |

### units
Belongs to a course. `order_index` gives the position, `color_hex` the banner and node colour.
Constraint `uq_unit_order`: one position per course.

### skills
Belongs to a unit. `icon_name` selects the icon on the path.
Constraint `uq_skill_order`: one position per unit.

### lessons
Belongs to a skill. `lesson_number` orders lessons inside a skill, `xp_reward` is the first-completion reward.
Constraint `uq_lesson_number`: unique within a skill.

### exercises
Belongs to a lesson.

| Column | Notes |
|---|---|
| `exercise_type` | `multiple_choice`, `word_bank`, `match_pairs`, `fill_blank`, `type_answer` |
| `instruction` | Heading shown to the learner |
| `prompt` | The question text |
| `audio_text` | Text read aloud by text-to-speech (optional) |
| `hint` | Optional hint |
| `payload_json` | What the learner sees to build an answer (choices, words, pairs) |
| `answer_json` | The solution. Never returned by the API. |

Constraint `uq_exercise_order`: unique position within a lesson.

The JSON shapes per type:

| Type | `payload_json` | `answer_json` |
|---|---|---|
| multiple_choice | `{"choices": [..]}` | `{"correct": "text"}` |
| fill_blank | `{"choices": [..]}` | `{"correct": "text"}` |
| word_bank | `{"words": [..]}` | `{"correct": ["word", "word", ...]}` in order |
| match_pairs | `{"left_items": [..], "right_items": [..]}` | `{"pairs": {"left": "right", ...}}` |
| type_answer | `{"placeholder": "..."}` | `{"accepted": ["answer 1", "answer 2"]}` |

### users
Learner profile and all gamification state.

| Column | Meaning |
|---|---|
| `xp` | Total XP, indexed for the leaderboard |
| `gems` | Currency used to refill hearts |
| `hearts`, `hearts_updated_at` | Current hearts and the time the regeneration clock was last advanced |
| `streak_days`, `longest_streak`, `last_activity_date` | Streak state; the streak shown is "expired" on read if the last activity is older than yesterday |
| `daily_xp_goal` | Target XP per day |
| `daily_xp_today`, `daily_xp_date` | XP earned on `daily_xp_date`; treated as 0 when the date is not today |
| `active_course_id` | Selected course; set to NULL if that course is deleted |

### user_lesson_progress
One row per (user, lesson), created on first completion and updated on replays.
`best_score` is the best accuracy percentage, `attempts` the number of completions.
Constraint `uq_user_lesson` prevents duplicates.

### achievements and user_achievements
`achievements` is the catalog (unique `code`). `user_achievements` records which badge a user unlocked and when. Constraint `uq_user_achievement` prevents duplicate unlocks.

## 4. Relationships and delete behaviour

| Relationship | On delete |
|---|---|
| course → units → skills → lessons → exercises | CASCADE: deleting a parent removes its children |
| user → progress, user → achievements | CASCADE |
| lesson → user progress | CASCADE |
| achievement → user achievements | CASCADE |
| course → users.active_course_id | SET NULL |

Foreign keys are switched on explicitly for SQLite (`PRAGMA foreign_keys=ON`) because SQLite ignores them by default.

## 5. Indexes

- `users.xp` for ranking, `users.username` and `courses.slug` and `achievements.code` (unique lookups).
- Every foreign key column used for joins (`course_id`, `unit_id`, `skill_id`, `lesson_id`, `user_id`, `achievement_id`).

## 6. What is stored and what is derived

| Value | Stored? | How it is produced |
|---|---|---|
| Skill status (locked / available / completed) | No | From `user_lesson_progress` each time the path is requested |
| Lesson locked flag | No | Lessons unlock in order; earlier lessons must be complete |
| Crowns | No | One crown when all lessons in a skill are done |
| Current hearts | Partly | `hearts` + whole 30-minute periods since `hearts_updated_at` |
| Current streak | Partly | `streak_days` unless `last_activity_date` is older than yesterday |
| Today's XP | Partly | `daily_xp_today` if `daily_xp_date` is today, else 0 |
| Leaderboard rank | No | Counted from `users.xp` with ties broken by lower `id` |
| League (Bronze / Silver) | No | Silver when XP is at least 300 |
| Achievement progress and tier | No | Computed from XP, streak, lessons completed, perfect lessons |
| Achievement unlocked | Yes | Row in `user_achievements` |

Derived values cannot drift out of sync with the data they come from. Stored values are used only when history cannot be reconstructed.

## 7. Seeding

`seed_database` runs at every startup and is safe to repeat:

- Empty database: inserts both courses, 5 achievements, the demo learner (`alex_learner`: 65 XP, 130 gems, 3-day streak, first 3 French lessons done) and 7 rival learners for the leaderboard.
- Existing database: only adds units or skills that are missing and refreshes achievement text. Learner progress is never touched.

## 8. Known schema limitations

- `exercise_type` is a plain string; the allowed values are enforced by the API response schema and the seed builders, not by a database CHECK constraint.
- There is no history of XP events, so weekly leaderboards and activity calendars cannot be built from existing data.
- No migration tool (Alembic) is configured.
