# Duolingo Web App Clone

A fullstack, gamified language-learning web application inspired by Duolingo Web, built with **Next.js 16 (App Router + TypeScript + Tailwind CSS v4)** on the frontend and **FastAPI + SQLAlchemy 2.0 + SQLite (WAL)** on the backend.

It features a complete interactive **French** curriculum (**6 units, 16 skills, 32 lessons, 160 exercises**) and a **German** starter course (**1 unit, 2 skills, 4 lessons, 20 exercises**) backed by persistent XP, hearts, streaks, daily goals, tiered achievements, weekly XP leaderboards, audio feedback, and full light/dark mode support.

---

## Table of Contents

1. [Key Features](#key-features)
2. [Architecture Overview](#architecture-overview)
3. [Project Structure](#project-structure)
4. [Architecture & Design Decisions](#architecture--design-decisions)
5. [Database Schema](#database-schema)
6. [REST API Reference](#rest-api-reference)
7. [Gamification & Progression Rules](#gamification--progression-rules)
8. [Implemented vs. Mocked Features](#implemented-vs-mocked-features)
9. [Local Setup & Running](#local-setup--running)
10. [Verification & Test Suite](#verification--test-suite)

---

## Key Features

- **Winding Progressive Learning Path (`/`)**:
  - Dynamically computed **Unit → Skill → Lesson** tree with progressive unlocking, completion rings, and Unit color themes (`#58CC02`, `#CE82FF`, `#00CD9C`, `#1CB0F6`, `#FF9600`, `#FF5CA8`).
  - Dynamic sticky Unit Header that updates its title, unit number, color lip, and **Guidebook** as you scroll across units, plus milestone Chest/Trophy nodes, `Jump here?` preview modal, and scroll-to-top navigation.
- **Full-Screen Interactive Lesson Player (`/lesson/[id]`)**:
  - Supports **5 interactive exercise types**:
    1. `multiple_choice` — translation selection cards with spoken prompts
    2. `word_bank` — interactive clickable word tiles with audio playback
    3. `match_pairs` — live pair matching (validated pair-by-pair against the backend)
    4. `fill_blank` — sentence completion with inline spoken option chips
    5. `type_answer` — free-text typing with French accent, smart-quote, and punctuation normalization
  - **Mistake Review Queue**: Incorrect exercises are tracked and re-queued at the end of the lesson with a `"Let's review the exercise(s) you missed!"` intro and `Previous mistake` badge.
  - **Combo Streak & Feedback**: Gold progress bar sparkle mode at `5+` consecutive answers, cheering Duo checkpoint banner at `3`/`5` streak, exit confirmation guard (`ExitLessonModal`), mid-lesson out-of-hearts recovery (`OutOfHeartsModal`), and a two-step animated `LessonCompleteView` celebration + streak calendar.
- **Persistent Gamification Pages**:
  - **Practice (`/practice`)**: `Target Practice` preview + interactive **2-question Heart Practice quiz** (`HeartPracticeModal`) that awards **+1 heart** via the API.
  - **Leaderboards (`/leaderboard`)**: Live weekly XP rankings alongside `7` seeded peer learners, promotion zone divider, status emoji picker, and league tier shields.
  - **Quests (`/quests`)**: Daily XP goal progress bar + daily practice status driven directly by backend metrics.
  - **Shop (`/shop`)**: Live **Refill Hearts (`50 Gems`)** transaction alongside mocked Super & Streak Freeze cards.
  - **Profile (`/profile`)**: Live joined date, enrolled course flags, `2×2` statistics grid, and **5 tiered achievements** (`Wildfire`, `Sage`, `Champion`, `Scholar`, `Sharpshooter`) with expandable `View all`.
  - **Settings (`/settings`)**: Persistent Dark/Light appearance, sound/animation/motivational/listening toggles, Daily XP goal updates (`10`, `20`, `30`, `50` XP), course switching (`French` ↔ `German`), mocked settings sub-tabs, and a **Streak Day Simulator (`+1 day`, `+2 missed days`, `Sync Today`)** for deterministic QA testing.

---

## Architecture Overview

```text
┌────────────────────────────────────────────────────────────────────────────┐
│                        Frontend (Next.js 16 + React 19)                    │
│  src/app/(main)/* (3-col App Shell)      src/app/lesson/[id] (Full-screen) │
│        │                                        │                          │
│        └──────────► UserContext ◄─────── useLessonPlayer                   │
│                          │                      │                          │
│                          └──────► src/lib/api.ts (no-store REST client)    │
└─────────────────────────────────────────────────┼──────────────────────────┘
                                                  │ HTTP + JSON (CORS)
┌─────────────────────────────────────────────────┼──────────────────────────┐
│                         Backend (FastAPI + SQLAlchemy 2.0)                 │
│  app/routers/* (Thin HTTP validation & DI)                                 │
│        │                                                                   │
│        ├──► app/exceptions.py + @app.exception_handler(AppError)           │
│        └──► app/services/* (lesson, path, hearts, streak, user, lb)        │
│                   │                                                        │
│                   ▼                                                        │
│             app/models.py ──► SQLite (duolingo.db, WAL + PRAGMA FK)        │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## Project Structure

```text
duolingo-clone/
├── .gitignore
├── README.md
├── backend/
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py                      # FastAPI entrypoint, CORS, lifespan seeding, AppError handler
│   │   ├── config.py                    # Settings & constants (BASE_DIR DB path, hearts, XP defaults)
│   │   ├── database.py                  # SQLAlchemy engine, SQLite WAL + FK PRAGMAs, get_db dependency
│   │   ├── dependencies.py              # Current seeded learner resolver (get_current_user)
│   │   ├── exceptions.py                # Domain exceptions (AppError, BadRequestError, ForbiddenError, NotFoundError)
│   │   ├── models.py                    # 9 SQLAlchemy ORM models
│   │   ├── schemas.py                   # Strict Pydantic v2 request/response schemas
│   │   ├── seed.py                      # Idempotent DB seeder + additive curriculum/achievement sync
│   │   ├── data/
│   │   │   ├── exercise_builders.py     # Shared builders (mcq, bank, match, blank, type_answer)
│   │   │   ├── french_course.py         # 6 units, 16 skills, 32 lessons, 160 exercises
│   │   │   ├── german_course.py         # 1 unit, 2 skills, 4 lessons, 20 exercises
│   │   │   └── gamification.py          # Achievement definitions & 7 leaderboard competitors
│   │   ├── routers/
│   │   │   ├── users.py                 # /api/users/me* profile, goal, hearts, streak sim, course switch
│   │   │   ├── path.py                  # /api/path progressive skill tree
│   │   │   ├── lessons.py               # /api/lessons/{id}, /check, /complete
│   │   │   └── leaderboard.py           # /api/leaderboard & /api/achievements
│   │   └── services/
│   │       ├── hearts_service.py        # Lazy O(1) 30-min regen, deduction, gem/practice refill
│   │       ├── streak_service.py        # Lazy calendar-date XP & streak transitions + simulator
│   │       ├── path_service.py          # 3-query eager loading & derived lock/completion status
│   │       ├── lesson_service.py        # Unicode answer normalization, grading, atomic completion
│   │       ├── user_service.py          # Profile assembly, daily goal, course switching
│   │       └── leaderboard_service.py   # Leaderboard ranking & tiered achievement computation
│   └── tests/
│       ├── test_api.py                  # End-to-end HTTP integration tests (temp SQLite per test)
│       └── test_services.py             # Unit tests for hearts, streaks, unlocking, exercise grading
└── frontend/
    ├── package.json
    ├── next.config.ts
    ├── tsconfig.json
    └── src/
        ├── app/
        │   ├── globals.css              # Tailwind v4 setup, light/dark CSS tokens, keyframes
        │   ├── icon.svg                 # Custom green Duolingo owl app icon
        │   ├── layout.tsx               # Nunito Google Font + metadata + <UserProvider>
        │   ├── (main)/                  # Route Group wrapping main pages with 3-column chrome
        │   │   ├── layout.tsx           # LeftSidebar + <main> (mobile StatsStrip) + RightPanel
        │   │   ├── page.tsx             # Home -> LearningPath
        │   │   ├── practice/page.tsx    # Practice Hub + Target Practice + collections
        │   │   ├── leaderboard/page.tsx # Weekly Bronze League standings
        │   │   ├── quests/page.tsx      # Daily quests & monthly challenges
        │   │   ├── shop/page.tsx        # Gem shop & power-ups
        │   │   ├── profile/page.tsx     # Profile banner, 2x2 stats, tiered achievements
        │   │   └── settings/page.tsx    # Preferences, daily goal, course switcher, streak simulator
        │   └── lesson/[id]/page.tsx     # Distraction-free lesson runner
        ├── context/UserContext.tsx      # Global HUD state, title sync & useSyncExternalStore prefs
        ├── hooks/useLessonPlayer.ts     # Lesson state machine, combo streak, review re-queue
        ├── lib/
        │   ├── api.ts                   # Typed REST client (`cache: "no-store"`)
        │   └── sound.ts                 # SpeechSynthesis TTS & synthesized Web Audio effects
        ├── types/index.ts               # TypeScript contracts mirroring backend schemas
        └── components/
            ├── exercises/               # 5 exercise components matching exercise_type union
            ├── layout/                  # LeftSidebar, SidebarIcons, RightPanel, StatsStrip, StreakModal
            ├── lesson/                  # LessonCompleteView, LessonDialogs
            ├── mascot/DuoOwl.tsx        # Multi-mood animated SVG owl mascot
            ├── path/                    # LearningPath, SkillNode, GuidebookView
            ├── practice/                # HeartPracticeModal
            ├── settings/                # SettingsSubPages, SettingsNavCards
            └── ui/                      # DuoButton, Modal
```

---

## Architecture & Design Decisions

### 1. Backend Modularity: Thin Routers, Service Layer & Single `AppError` Pipeline
- **Thin Routers (`15–68` lines each)**: Routers handle only FastAPI dependency injection (`get_db`, `get_current_user`), Pydantic input/output validation, and HTTP routing.
- **No Unnecessary Repository Layer**: Domain rules sit in `app/services/*` using SQLAlchemy 2.0 `select(...)` directly rather than adding redundant one-line repository wrappers around `Session`.
- **Global Domain Exception Handler (`exceptions.py` + `main.py`)**: Services raise typed domain exceptions (`BadRequestError`, `ForbiddenError`, `NotFoundError` extending `AppError`), translated once by `@app.exception_handler(AppError)` so routers stay clean without repetitive `try/except` boilerplate.

### 2. SQLite + WAL Mode Anchored via `BASE_DIR`
- **Zero-Dependency Portability**: Using SQLite (`backend/duolingo.db`) lets evaluators boot the backend immediately without running Postgres or Docker, while `DATABASE_URL` remains overridable via environment variable.
- **Concurrency & Integrity (`database.py`)**: Every SQLite connection runs `PRAGMA foreign_keys=ON` (off by default in SQLite) and `PRAGMA journal_mode=WAL` so concurrent browser reads do not lock writes.
- **Directory-Independent Path (`config.py`)**: `DEFAULT_DB_URL` resolves from `Path(__file__).resolve().parent.parent`, preventing accidental duplicate SQLite files when commands run from repo root vs `backend/`.

### 3. Cohesive Single `models.py` and `schemas.py`
- Keeping ORM tables in one module (`models.py`) avoids circular `relationship()` imports across courses, lessons, progress, and users.
- Keeping API contracts in `schemas.py` preserves strict server-to-client parity (`UserProfileOut`, `LessonDetailOut`, etc.), and `ExerciseOut` intentionally omits `answer_json` so lesson answers cannot be inspected in browser DevTools during `GET /api/lessons/{id}`.

### 4. Polymorphic `Exercise` Table with JSON Payloads
- Instead of 5 sparse subtype tables or 5-way joins, `Exercise` stores `exercise_type` plus structured `payload_json` and `answer_json`.
- `backend/app/data/exercise_builders.py` enforces consistent payload shapes via factory helpers (`mcq`, `bank`, `match`, `blank`, `type_answer`), while `lesson_service.py` grades each type safely including `unicodedata.normalize("NFKD", ...)` accent folding and smart-quote handling for French/German keyboards.

### 5. Derived Unlocking & Atomic Lesson Completion
- **No Mutable `is_unlocked` Column**: Skill and lesson lock state is computed dynamically in `path_service.py` from `UserLessonProgress` (with a `UniqueConstraint("user_id", "lesson_id")` upsert per replay). `get_learning_path()` uses `selectinload(Unit.skills).selectinload(Skill.lessons)` so full-path rendering executes in 3 bounded queries rather than N+1 loops.
- **Transactional Integrity**: `complete_lesson()` runs progress upsert, XP/gem rewards, streak update, `db.flush()`, and achievement unlocking inside one transaction before `db.commit()`.

### 6. Lazy Timestamp-Driven Hearts & Calendar Streaks (Zero Cron Jobs)
- **Heart Regeneration (`hearts_service.py`)**: `refresh_hearts()` computes `elapsed_seconds // (30 * 60)` `O(1)` on demand and advances `hearts_updated_at` in exact `30`-minute increments so partial waiting progress is preserved across requests.
- **Calendar Daily Goals & Streaks (`streak_service.py`)**: Daily XP (`get_effective_daily_xp`) and streak expiration (`get_effective_streak`) resolve lazily by comparing UTC calendar dates (`daily_xp_date` / `last_activity_date`), with a future-date guard so simulated dates in Settings don't break real-time submissions.
- **Note on Read Endpoints**: `GET /api/users/me` and lesson loads commit only when `db.is_modified(user)` is `True` after lazy regeneration.

### 7. Idempotent Database Seeder with Additive Curriculum Sync
- `seed_database()` runs inside FastAPI `lifespan` on startup.
- If the DB is empty, it seeds both courses (`180` exercises), `5` achievements, starter learner `@alex_learner` (`65 XP`, `3-day streak`, `5 hearts`, `130 gems`, `15` daily XP today, first `3` French lessons pre-completed), and `7` leaderboard peers (`15–340 XP`).
- If the DB already exists, `_sync_missing_curriculum()` and `_sync_achievements()` add newly introduced units/skills/lessons or metadata updates non-destructively without wiping existing user progress.

### 8. Next.js Route Groups, Hydration-Safe Context & Audio Architecture
- **App Router Route Groups**: `(main)/` applies the 3-column responsive layout (`LeftSidebar`, `<main>`, scroll-then-pin `RightPanel`), while `/lesson/[id]` renders full-screen outside `(main)/` for focus.
- **Live Non-Cached REST Sync**: `api.ts` sets `cache: "no-store"` on all requests so HUD counters reflect database mutations immediately after lesson completions, refills, or course switches.
- **Hydration-Safe Preferences (`UserContext.tsx`)**: Reads UI preferences (`darkMode`, `soundEffects`, `animations`, `motivationalMessages`, `listeningExercises`, `statusEmoji`) via React 19 `useSyncExternalStore`, toggling `.dark` cleanly on `<html>` (`@custom-variant dark` in `globals.css`).
- **Scroll-Then-Pin Right Rail (`RightPanel.tsx`)**: Computes `sticky` top offset via `ResizeObserver` (`Math.min(0, window.innerHeight - el.offsetHeight)`) so the right rail scrolls naturally until footer links reach the bottom edge, then pins cleanly just like Duolingo Web.
- **Zero External Media Failures**: Spoken phrases use browser `SpeechSynthesis` (`fr-FR` / `de-DE`), UI sound cues use synthesized Web Audio API oscillators (`sound.ts`), and the animated `DuoOwl` (`idle`, `happy`, `sad`, `pleading`, `celebrate`, `super`, `spin`) + sidebar icons are self-contained inline SVGs.

---

## Database Schema

Defined in [backend/app/models.py](file:///c:/Projects/duolingo-clone/backend/app/models.py):

| Table | Key Columns & Constraints | Purpose |
|---|---|---|
| `courses` | `id`, `slug` (unique, indexed), `title`, `language_code`, `flag_emoji`, `is_active` | Top-level language courses (`french`, `german`) |
| `units` | `id`, `course_id` (FK), `title`, `description`, `order_index`, `color_hex` (`uq_unit_order`) | Visual curriculum sections & color bands |
| `skills` | `id`, `unit_id` (FK), `title`, `description`, `icon_name`, `order_index` (`uq_skill_order`) | Path nodes grouping sequential lessons |
| `lessons` | `id`, `skill_id` (FK), `title`, `lesson_number`, `xp_reward` (`uq_lesson_number`) | Playable units (2 lessons per skill, 15 XP default) |
| `exercises` | `id`, `lesson_id` (FK), `order_index`, `exercise_type`, `instruction`, `prompt`, `audio_text`, `hint`, `payload_json`, `answer_json` (`uq_exercise_order`) | Interactive drills stored as typed JSON payloads |
| `users` | `id`, `username` (unique), `display_name`, `avatar_color`, `active_course_id` (`SET NULL`), `xp` (indexed), `gems`, `hearts`, `hearts_updated_at`, `streak_days`, `longest_streak`, `last_activity_date`, `daily_xp_goal`, `daily_xp_today`, `daily_xp_date`, `created_at` | Learner profile & gamification state |
| `user_lesson_progress` | `id`, `user_id` (FK), `lesson_id` (FK), `completed_at`, `best_score`, `attempts` (`uq_user_lesson`) | Completed lessons & high-water accuracy |
| `achievements` | `id`, `code` (unique), `title`, `description`, `icon_name` | Badge catalog (`Wildfire`, `Sage`, `Champion`, `Scholar`, `Sharpshooter`) |
| `user_achievements` | `id`, `user_id` (FK), `achievement_id` (FK), `unlocked_at` (`uq_user_achievement`) | Unlocked learner badges |

---

## REST API Reference

Interactive Swagger docs are available when running locally at `http://127.0.0.1:8000/docs`.

| Method & Endpoint | Description | Request Body / Params |
|---|---|---|
| `GET /health` | Liveness probe (`{"status": "ok"}`) | — |
| `GET /api/users/me` | Active learner profile + lazy heart regen & live stats | — |
| `PATCH /api/users/me/daily-goal` | Update daily XP target (`10`, `20`, `30`, `50`) | `{"daily_xp_goal": 30}` |
| `POST /api/users/me/hearts/refill` | Refill hearts (`gems` costs 50 for full; `practice` grants +1) | `{"method": "gems" \| "practice"}` |
| `POST /api/users/me/streak/simulate` | Advance streak clock for testing (`1` = next day, `2` = missed day reset) | `{"days_ahead": 1}` |
| `PUT /api/users/me/course` | Switch active course (`french` ↔ `german`) | `{"course_id": 2}` |
| `GET /api/path` | Active course tree (`units -> skills -> lessons`) + available courses | — |
| `GET /api/lessons/{lesson_id}` | Fetch lesson exercises (answers omitted; `403` if locked) | Path `lesson_id` |
| `POST /api/lessons/{lesson_id}/check` | Grade single exercise or single pair; deducts 1 heart on wrong submit | `{"exercise_id": 1, "answer": ...}` |
| `POST /api/lessons/{lesson_id}/complete` | Complete lesson atomically, award XP/gems, update streak & badges | `{"correct_count": 5, "total_count": 5}` |
| `GET /api/leaderboard` | Ranked learners by XP + current learner rank | Query `limit` (`1–100`, default `20`) |
| `GET /api/achievements` | All achievements with live computed `level`, `progress`, `target` | — |

---

## Gamification & Progression Rules

- **Hearts**: Max `5` hearts; wrong answers deduct `1` heart and start a `30`-minute lazy recovery timer (`hearts == 0` blocks checking answers until refilled via `50` gems or `+1` Practice).
- **XP & Gems**:
  - First completion of a lesson: full `xp_reward` (`15–20 XP`) + `10` gems.
  - Replaying a completed lesson: `max(5, xp_reward // 2)` (`7–10 XP`) + `5` gems.
- **Tiered Achievements**:
  - **Wildfire** (`streak_3`): `5` / `14` / `30` day streaks
  - **Sage** (`xp_100`): `100` / `250` / `500` XP
  - **Champion** (`first_lesson`): First lesson completed / Top 3 in Bronze League
  - **Scholar** (`lessons_5`): `10` / `20` / `32` unique lessons
  - **Sharpshooter** (`perfect_lesson`): `3` / `8` / `15` lessons finished at `100%` accuracy

---

## Implemented vs. Mocked Features

| Area | Behavior in This App |
|---|---|
| Learning path, 5 exercise types, grading & lesson completion | **Real backend + SQLite persistence** |
| XP, gems, hearts regen/deduction/refill, daily goal & calendar streaks | **Real backend + SQLite persistence** |
| Multi-course switching (`French` ↔ `German`) & Weekly Leaderboard | **Real backend + SQLite persistence** |
| Dark mode, sound/animation toggles & status emoji | **Persisted client-side (`localStorage`)** |
| Authentication | Simplified to a single pre-seeded demo account (`@alex_learner`); `Log Out` opens a Demo Account notice |
| Super Duolingo, Shop `Unlimited Hearts` & `Streak Freeze` | Mocked UI cards with informative modal notices |
| Practice Hub (`Target Practice`, `Speak`, `Listen`, `Mistakes`, `Words`, `Stories`) | Mocked placeholder cards + modals (`Practice for Hearts` is **real**) |
| Social Friends (`Find friends`, `Invite friends`, `Friend Streaks`) & Monthly Quests | Mocked UI placeholders matching Duolingo Web layout |

---

## Local Setup & Running

### Prerequisites
- **Python 3.12+**
- **Node.js 20+** and **npm**

### 1. Start the Backend API (`http://127.0.0.1:8000`)

**Windows (PowerShell):**
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

**macOS / Linux:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

On first boot, FastAPI creates `backend/duolingo.db`, enables SQLite WAL mode, and runs `seed_database()`.

### 2. Start the Frontend (`http://localhost:3000`)

Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### Environment Variables (Optional)

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | `sqlite:///.../backend/duolingo.db` | Override SQLAlchemy database URL |
| `CORS_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | Comma-separated allowed frontend origins |
| `NEXT_PUBLIC_API_URL` | `http://127.0.0.1:8000` | Backend base URL used by `frontend/src/lib/api.ts` |

---

## Verification & Test Suite

### Backend Tests (`pytest`)
Integration tests isolate themselves using temporary per-test SQLite databases (`tmp_path`) without modifying your local `duolingo.db`:

```bash
# Inside backend/ with venv activated
pytest -v
```

Covers:
- `test_api.py`: `/health`, initial path state, full lesson completion unlocking subsequent units, global HTTP `403`/`404`/`400`/`422` errors, daily goal updates, streak simulation, and French ↔ German course switching.
- `test_services.py`: Lazy `30`-minute heart regeneration preserving partial minutes, heart deduction/refill rules, streak increment/reset calendar rules, progressive skill/lesson unlocking, and all `5` exercise graders including accent/smart-quote normalization and replay XP scaling.

### Frontend Checks
```bash
cd frontend
npx tsc --noEmit
npm run lint
npm run build
```
