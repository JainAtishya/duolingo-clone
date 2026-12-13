# Duolingo Web App Clone

A fullstack gamified language-learning web app inspired by Duolingo Web, built with **Next.js 16 (App Router, TypeScript, Tailwind CSS v4)** and **FastAPI (Python, SQLAlchemy 2.0, SQLite WAL)**.

It includes a complete **French** course (**6 units, 16 skills, 32 lessons, 160 exercises**) and a **German** starter course (**1 unit, 2 skills, 4 lessons, 20 exercises**) — `180` exercises total — backed by real database persistence for XP, hearts, gems, streaks, daily goals, Bronze League leaderboards, and tiered achievements.

---

## Table of Contents

1. [Live Demo & Assignment Coverage](#live-demo--assignment-coverage)
2. [Key Features](#key-features)
3. [How Everything Connects](#how-everything-connects)
4. [Project Structure](#project-structure)
5. [Architecture, Clean Code & Design Decisions](#architecture-clean-code--design-decisions)
6. [Tradeoffs to Keep in Mind](#tradeoffs-to-keep-in-mind)
7. [Database Schema](#database-schema)
8. [REST API Reference](#rest-api-reference)
9. [Gamification & Progression Rules](#gamification--progression-rules)
10. [Real vs. Mocked Features & Assumptions](#real-vs-mocked-features--assumptions)
11. [Production Deployment (Vercel + Render)](#production-deployment-vercel--render)
12. [Local Setup & Running Tests](#local-setup--running-tests)
13. [License](#license)

---

## Live Demo & Assignment Coverage

- **Frontend (Vercel):** [https://duolingo-clone-blond-one.vercel.app](https://duolingo-clone-blond-one.vercel.app)
- **Backend API (Render):** [https://duolingo-clone-api-a1c9.onrender.com](https://duolingo-clone-api-a1c9.onrender.com)
- **Interactive Swagger Docs:** [https://duolingo-clone-api-a1c9.onrender.com/docs](https://duolingo-clone-api-a1c9.onrender.com/docs)

*(Note: If the Render free-tier instance has spun down between UptimeRobot checks, the first API request may take ~30–50 seconds to wake up.)*

| Category | Assignment Requirement | Status | Implementation Highlights |
|---|---|---|---|
| **Core** | **Learning Path / Skill Tree** | Implemented | Winding S-curve path, unit banners, derived locks (`path_service.py`), progress rings, single-crown skill mastery badge, Streak/Gems/Hearts HUD (`StatsStrip`) + XP summary |
| **Core** | **Lesson Player (`5` Exercise Types)** | Implemented | `multiple_choice`, `word_bank`, `match_pairs`, `fill_blank`, `type_answer`, progress & combo streak bars, mistake review loop, completion & campfire streak screens |
| **Core** | **Gamification & Persistence** | Implemented | SQLite persistence for XP, gems, hearts (`30`-min lazy regen + `50` gem / `+1` practice refills), daily XP goal, calendar streaks + Streak Simulator, Bronze League leaderboard (by total XP) |
| **Core** | **Seeded Content & Profile** | Implemented | Idempotent startup seeding (`seed.py`) with French (`160` exercises), German (`20` exercises), `@alex_learner` starter progress (`3` lessons, `65 XP`, `3`-day streak), `/profile` stats |
| **Mocked** | **Allowed Placeholders** | Implemented | Single seeded learner auth, Super Duolingo, Streak Freeze, `Target Practice` / `Speak` / `Listen` / `Mistakes` / `Words` / `Stories`, social invites, mocked Settings sub-pages |
| **Bonus** | **Exercise Audio (TTS + SFX)** | Implemented | Native `SpeechSynthesis` phrase playback + Web Audio chime SFX (`sound.ts`) |
| **Bonus** | **Achievements / Badges** | Implemented | `5` dynamic tiered achievements (`Wildfire`, `Sage`, `Champion`, `Scholar`, `Sharpshooter`) via `GET /api/achievements` |
| **Bonus** | **Real Seeded Leaderboard** | Implemented | Live SQL ranking across `@alex_learner` + `7` peer accounts with Promotion Zone & status picker |
| **Bonus** | **Dark Mode & Responsive UI** | Implemented | Light/dark theme (`localStorage`), responsive mobile (`320px+`), tablet (`md`), and desktop (`lg+`) layouts |
| **Bonus** | **Timed / "Legendary" Mode** | Placeholder | Shown cleanly as the `Target Practice` Super preview card/modal rather than a live timed quiz |

---

## Key Features

- **Winding Learning Path (`/`)**:
  - Sequential **Unit → Skill → Lesson** progression computed live from completed lessons, with per-unit color themes (`#58CC02`, `#CE82FF`, `#00CD9C`, `#1CB0F6`, `#FF9600`, `#FF5CA8`).
  - Dynamic sticky Unit Header that updates unit title, number, and **Guidebook** (`GuidebookView`) as you scroll down units, alongside milestone Chest/Trophy popovers, spinning `DuoOwl` path mascots, and a scroll-to-top button.
  - Responsive across **mobile (`320px+`)** (sticky `StatsStrip`, bottom tab bar + `More` menu sheet), **tablet (`768px–1023px`)** (icon-only left rail), and **desktop (`1024px+`)** (full 3-column layout with scroll-then-pin `RightPanel`).
- **Full-Screen Lesson Runner (`/lesson/[id]`)**:
  - Supports **5 interactive exercise types**:
    1. `multiple_choice` — translation selection with spoken target-language prompts
    2. `word_bank` — interactive clickable word tiles with TTS audio on tap
    3. `match_pairs` — pair matching verified live against the backend
    4. `fill_blank` — sentence completion with inline spoken option chips
    5. `type_answer` — free-text typing that forgives missing accents, punctuation, and smart quotes
  - **Mistake Review Loop**: Missed exercises are saved and re-asked at the end of the lesson with a `"Previous mistake"` badge before finishing.
  - **Gamified Feedback**: Combo streak bar (`2 in a row`, gold sparkle bar at `5+`), streak celebration checkpoints (`3`/`5` in a row), exit guard modal (`ExitLessonModal`), mid-lesson out-of-hearts recovery (`OutOfHeartsModal`), and a two-step animated `LessonCompleteView` + campfire streak summary.
- **Gamification & Account Screens**:
  - **Practice (`/practice`)**: `Target Practice` preview + interactive **2-question Heart Practice modal** (`HeartPracticeModal`) that awards **+1 heart** via the backend.
  - **Leaderboards (`/leaderboard`)**: Bronze League leaderboard ranked live by cumulative XP with `7` peer learners, `Promotion Zone` divider, live status emoji selector, and league shields.
  - **Quests (`/quests`)**: Daily XP goal progress and daily completion tracker backed by SQLite state.
  - **Shop (`/shop`)**: Real **Refill Hearts (`50 Gems`)** purchase plus mocked Super & Streak Freeze power-ups.
  - **Profile (`/profile`)**: Joined date, course flags, `2×2` live stats grid, and **5 tiered achievements** (`Wildfire`, `Sage`, `Champion`, `Scholar`, `Sharpshooter`) with expandable `View all`.
  - **Settings (`/settings`)**: Working `Preferences` (Sound, Animations, Motivational messages, Listening, Dark/Light mode), `Daily XP Goal` (`10`/`20`/`30`/`50`), `Courses` switcher (`French` ↔ `German`), mocked sub-pages (`Profile`, `Notifications`, `Privacy`, `Subscription`, `Help`), and a **Streak Day Simulator** (`+1 Day`, `+2 Missed Days`, `Sync Today`) to test streak progression immediately.

---

## How Everything Connects

```text
Browser (Next.js 16 + React 19)
 ├── (main)/* routes ──► 3-column shell (LeftSidebar + <main> + StatsStrip/RightPanel)
 └── lesson/[id]     ──► Full-screen lesson player (useLessonPlayer hook)
         │
         ▼  fetch(..., { cache: "no-store" }) via src/lib/api.ts
FastAPI Backend (Python 3.12)
 ├── app/routers/*        ──► Thin HTTP endpoints (validate inputs + inject user/db)
 ├── app/exceptions.py    ──► Converts AppError subclasses into JSON responses once
 └── app/services/*       ──► Core business rules (hearts, streaks, path, grading, XP)
         │
         ▼  SQLAlchemy 2.0 ORM
SQLite (backend/duolingo.db with WAL mode + foreign keys ON)
```

---

## Project Structure

```text
duolingo-clone/
├── .gitignore
├── LICENSE
├── README.md
├── backend/
│   ├── requirements.txt
│   ├── tests/
│   │   ├── test_api.py                  # FastAPI HTTP endpoint & error integration tests
│   │   └── test_services.py             # Hearts, streaks, path unlocking & grading unit tests
│   └── app/
│       ├── main.py                      # App startup, lifespan seeding, CORS, global AppError handler
│       ├── config.py                    # Centralized settings (BASE_DIR DB path, hearts, XP defaults)
│       ├── database.py                  # SQLAlchemy engine, SQLite WAL + FK PRAGMAs, get_db dependency
│       ├── dependencies.py              # Single active-user resolver (get_current_user)
│       ├── exceptions.py                # Shared HTTP domain errors (400, 403, 404)
│       ├── models.py                    # All 9 relational database tables in one clean module
│       ├── schemas.py                   # Strict Pydantic v2 API contracts (hides answer_json)
│       ├── seed.py                      # Idempotent startup seeder & non-destructive curriculum sync
│       ├── data/                        # Static seed content separated from DB logic
│       │   ├── exercise_builders.py     # Factory helpers preventing malformed drill payloads
│       │   ├── french_course.py         # 6 units, 16 skills, 32 lessons, 160 exercises
│       │   ├── german_course.py         # 1 unit, 2 skills, 4 lessons, 20 exercises
│       │   └── gamification.py          # 5 achievements + 7 leaderboard competitors
│       ├── routers/                     # Thin API routes (20–68 lines each)
│       │   ├── users.py
│       │   ├── path.py
│       │   ├── lessons.py
│       │   └── leaderboard.py
│       └── services/                    # Pure testable business logic
│           ├── hearts_service.py
│           ├── streak_service.py
│           ├── path_service.py
│           ├── lesson_service.py
│           ├── user_service.py
│           └── leaderboard_service.py
└── frontend/
    └── src/
        ├── app/
        │   ├── globals.css              # Tailwind v4 theme variables, dark mode, keyframes
        │   ├── icon.svg                 # Green Duolingo owl browser favicon
        │   ├── layout.tsx               # Nunito font + metadata + UserProvider
        │   ├── (main)/                  # Main 3-column layout pages
        │   │   ├── layout.tsx
        │   │   ├── page.tsx             # Learning Path
        │   │   ├── practice/page.tsx
        │   │   ├── leaderboard/page.tsx
        │   │   ├── quests/page.tsx
        │   │   ├── shop/page.tsx
        │   │   ├── profile/page.tsx
        │   │   └── settings/page.tsx
        │   └── lesson/[id]/page.tsx     # Distraction-free lesson runner
        ├── context/UserContext.tsx      # Global user HUD state, tab title sync & localStorage prefs
        ├── hooks/useLessonPlayer.ts     # Lesson state machine, combo streak & review queue
        ├── lib/
        │   ├── api.ts                   # Single typed REST client
        │   └── sound.ts                 # Browser SpeechSynthesis TTS + Web Audio chimes
        ├── types/index.ts               # TypeScript contracts matching backend schemas
        └── components/
            ├── exercises/               # 5 exercise UI components
            ├── layout/                  # LeftSidebar, SidebarIcons, RightPanel, StatsStrip, StreakModal
            ├── lesson/                  # LessonCompleteView, LessonDialogs
            ├── mascot/DuoOwl.tsx        # Self-contained animated SVG mascot
            ├── path/                    # LearningPath, SkillNode, GuidebookView
            ├── practice/                # HeartPracticeModal
            ├── settings/                # SettingsSubPages, SettingsNavCards
            └── ui/                      # DuoButton, Modal
```

---

## Architecture, Clean Code & Design Decisions

Every structural choice in this repository balances **clean code readability**, **modularity**, and **practicality without over-engineering**:

### Backend Decisions

1. **Thin Routers + Service Layer + Global `AppError` (Why No `repository/` or `controller/` Folders?)**
   - **What we did**: Kept routers (`app/routers/*.py`) tiny (`20–68` lines) so they only validate inputs via Pydantic and inject dependencies (`get_db`, `get_current_user`). All business rules live cleanly in `app/services/*`.
   - **Global error handling (`exceptions.py` + `main.py`)**: Instead of repeating `try/except HTTPException` in every route, services simply raise `BadRequestError` (`400`), `ForbiddenError` (`403`), or `NotFoundError` (`404`), and one `@app.exception_handler(AppError)` formats the JSON response consistently.
   - **Why no Repository/Controller folders**: On a 9-table SQLite app, wrapping SQLAlchemy `Session` inside extra repository classes would just add trivial one-line pass-through files. Keeping queries cleanly inside focused service functions gives us strong separation of concerns and easy unit testing with zero unnecessary boilerplate.

2. **Why `models.py` and `schemas.py` Stay Single Files (Instead of Nested Folders)**
   - **ORM Models (`models.py`, 191 lines)**: All 9 relational tables (`Course → Unit → Skill → Lesson → Exercise`, plus `User`, progress, and achievements) reference each other via foreign keys and relationships. Keeping them in one cohesive file completely avoids circular import bugs and removes the need for `__init__.py` re-export files.
   - **API Schemas (`schemas.py`, 186 lines)**: Kept separate from `models.py` so database columns (like `answer_json` or `hearts_updated_at`) are never accidentally returned to the browser. Keeping them in one flat file keeps API inputs and outputs scannable in seconds.

3. **Why Course Data Was Split Out of `seed.py` (`app/data/` + `exercise_builders.py`)**
   - Originally keeping all seeded exercises inside `seed.py` made the file way too long and mixed data with database logic.
   - Moving curriculum definitions into `french_course.py`, `german_course.py`, and `gamification.py`, and creating shared DRY builder helpers (`mcq`, `blank`, `bank`, `match`, `type_answer`) inside `exercise_builders.py` prevents typo drift across all `180` seeded exercises and keeps `seed.py` short and readable.
   - **Idempotent Seeding + Safe Sync**: Running `seed_database()` on startup skips re-creating users if the DB already exists, and safely inserts only missing units, skills, lessons, or achievement titles (`_sync_missing_curriculum`, `_sync_achievements`) without erasing active user progress.

4. **One `exercises` Table with JSON Columns (`payload_json`, `answer_json`)**
   - Instead of maintaining 5 separate exercise subtype tables joined across every lesson request, `Exercise` uses an `exercise_type` discriminator plus JSON columns.
   - `ExerciseOut` leaves out `answer_json` completely when sending lessons to the frontend, so learners cannot inspect correct answers in browser DevTools.
   - Answer grading (`_normalize_text` in `lesson_service.py`) uses `unicodedata.normalize("NFKD", ...)` so standard keyboards pass French/German answers naturally even if accents or curly apostrophes (`’`) are omitted.

5. **SQLite WAL Mode + `BASE_DIR` Path Anchoring (`config.py`, `database.py`)**
   - Anchored the default DB path via `Path(__file__).resolve().parent.parent` (`backend/duolingo.db`) so launching `uvicorn` from either the root folder or `backend/` never creates duplicate empty databases.
   - Enabled `PRAGMA foreign_keys=ON` (SQLite disables foreign-key enforcement by default) and `PRAGMA journal_mode=WAL` so reads and writes run smoothly side by side.

6. **Lazy Heart & Streak Computation (No Background Cron Jobs)**
   - **Hearts (`hearts_service.py`)**: Regenerates `1` heart per `30` minutes dynamically on request using `hearts_updated_at`. When regenerating hearts, timestamps advance in exact `30`-minute steps (never resetting to `now`) so partial waited minutes are preserved accurately.
   - **Daily XP & Streaks (`streak_service.py`)**: Checks UTC calendar dates (`daily_xp_date` and `last_activity_date`) on read so yesterday's `daily_xp_today` resets automatically without a midnight background worker, while guarding against simulated future dates breaking real-time actions.

7. **Derived Unlocking & Atomic Lesson Completion**
   - **Derived locks (`path_service.py`)**: Rather than storing an `is_unlocked` column that can go out of sync, skill/lesson availability is calculated from `UserLessonProgress`. `get_learning_path()` loads the tree in 3 bounded queries via `selectinload`, while `is_lesson_unlocked()` checks ordered lesson IDs directly without rebuilding the full tree.
   - **Safe transactions (`lesson_service.py`)**: Completing a lesson clamps reported totals to actual exercise counts, upserts progress, awards XP/gems, updates streaks, flushes changes (`db.flush()`), unlocks earned achievements, and commits once atomically (`db.commit()`).

### Frontend Decisions & Clean Code Refactors

1. **Next.js App Router Route Groups + Focused Modularity**
   - `(main)/` wraps normal navigation pages inside the 3-column shell (`LeftSidebar`, `<main>`, scroll-then-pin `RightPanel`), while `/lesson/[id]` sits outside `(main)/` for a distraction-free player.
   - **Targeted Modular Splits**: Rather than splitting UI into dozens of tiny 20-line files or letting files grow unwieldy, components follow Single Responsibility:
     - Split **`StatsStrip.tsx`** (4 HUD popovers) and **`SettingsNavCards.tsx`** out of `RightPanel.tsx` (reducing `RightPanel.tsx` from `952` → `481` lines).
     - Split **`GuidebookView.tsx`** out of `LearningPath.tsx`, **`HeartPracticeModal.tsx`** out of `practice/page.tsx` (`450` → `333` lines), **`LessonDialogs.tsx`** out of `lesson/[id]/page.tsx`, and **`SidebarIcons.tsx`** cleanly alongside `LeftSidebar.tsx`.
     - Shared **`DuoButton.tsx`**, **`Modal.tsx`**, **`api.ts`**, and **`ContinueFooter`** eliminate duplicated styles and fetch boilerplate across pages.

2. **Real-Time Client Sync & Disabling Experimental `cacheComponents` (`next.config.ts`)**
   - `api.ts` uses `cache: "no-store"` across all endpoints so hearts, XP, streaks, and course switches update instantaneously across the HUD.
   - **Key Bug Fix**: We explicitly kept Next.js experimental `cacheComponents` disabled in `next.config.ts`, because React's `<Activity>` route hiding preserved stale `"Wait, don't go!"` exit modals when reopening a lesson.

3. **Hydration-Safe Preferences & Zero External Asset Dependencies**
   - `UserContext.tsx` reads `localStorage` preferences (`darkMode`, `soundEffects`, `animations`, `motivationalMessages`, `listeningExercises`, `statusEmoji`) through React 19's `useSyncExternalStore` so server HTML and initial client hydration always match cleanly without dark-mode flicker.
   - Built `DuoOwl.tsx` (7 animated SVG moods), `SpeechSynthesis` TTS, and Web Audio chimes (`sound.ts`) completely natively so zero external MP3s, CDN images, or paid API keys are needed to run the app.

4. **Why Certain Frontend Files Stay ~400–570 Lines (Cohesion Over Tiny-File Sprawl)**
   - JSX markup with multi-line Tailwind utility classes naturally takes ~2–3× more lines than compact Python logic, so line count alone is not a modularity flaw when each file owns one clear concern:
     - **`SettingsSubPages.tsx` (`568` lines)**: Groups `7` small mocked Settings sub-views (`40–70` lines each) plus their shared `ToggleSwitch` in one cohesive file instead of creating 7 tiny scatter-shot files.
     - **`StatsStrip.tsx` (`459` lines)**: Keeps the 4 HUD popovers (`Course`, `Streak`, `Gems`, `Hearts`) together because they share a single `activePopover` state machine and hover-close timer.
     - **`LearningPath.tsx` (`494` lines)**, **`RightPanel.tsx` (`481` lines)**, **`lesson/[id]/page.tsx` (`491` lines)**, and **`settings/page.tsx` (`405` lines)**: Act cleanly as state/layout coordinators while delegating exercises (`useLessonPlayer.ts` + 5 exercise components), dialogs (`LessonDialogs.tsx`), and sub-views (`GuidebookView.tsx`, `HeartPracticeModal.tsx`) to focused child modules.

5. **Responsive Mobile & Tablet Engineering (`320px` to Desktop)**
   - **Zero horizontal scroll (`min-w-0` + `overflow-x: clip`)**: Added `min-w-0` on `<main>` and its flex wrapper alongside `overflow-x: clip` on `html` and the app shell (preserving `position: sticky` while keeping `320px` viewports overflow-free).
   - **Counter-shifted S-curve popovers**: Staggered `SkillNode`, Chest, and Trophy popovers stay centered (`max-sm:` counter-offset + CSS variable caret offset) so nodes near screen edges (`-68px`) never clip off small phones.
   - **Adaptive Chrome & Portal Modals**: `md+` shows the sidebar/icon rail; `< md` switches to a fixed bottom tab bar with a `More` drawer and sticky top `StatsStrip` (without `backdrop-blur` trap); `Modal.tsx` and `StreakModal.tsx` render via `createPortal(..., document.body)` at `z-[60]` with `max-h-[90vh]` so dialogs center above sticky headers and scroll cleanly on short screens.

---

## Tradeoffs to Keep in Mind

| Decision Made | Benefit Today | Tradeoff / Production Upgrade Path |
|---|---|---|
| **SQLite + WAL** instead of Postgres | Zero setup; works out of the box with 1 file | Single-writer lock under heavy traffic → switch `DATABASE_URL` env var to PostgreSQL |
| **Single Demo Account** (`@alex_learner`) | Instant UX with zero signup friction for evaluation | No multi-user auth/cookies → slot JWT verification into `dependencies.py:get_current_user` |
| **JSON columns on `Exercise`** | Single table covers all 5 exercise types with zero extra joins | Loose DB column typing → keep Python builder tests or add Pydantic union validation on write |
| **Lazy Heart/Streak Evaluation** | Zero Celery/cron infrastructure needed | Cannot send push alerts while offline; requires user read/request to trigger state rollover |
| **Client-Sent Lesson Totals** (`LessonCompleteRequest`) | Fast stateless completion flow (with `total_count` clamped to lesson size and no `simulated_date` accepted publicly) | Relies on `POST /complete` count after `POST /check` grading → add a server `lesson_sessions` table for strict anti-cheat |
| **Cumulative Leaderboard XP** (`User.xp`) | Instant Bronze League ranking across `7` peers via indexed `User.xp` | Scores represent all-time XP rather than 7-day rolling resets → add an `xp_events` table to compute weekly resets |
| **Client-Side Fetching (`useUser`)** vs Server Components | Instant client HUD updates after mutations without full-page reloads | Initial frame shows loading owl briefly instead of SSR HTML data prefetch |
| **Cohesive `~400–570`-line UI files** | Easy navigation with zero tiny-file bloat | If sub-views grow independently (e.g., Settings >10 tabs or HUD popovers gain independent API state), extract individual folders per feature |

---

## Database Schema

Defined in [backend/app/models.py](backend/app/models.py):

| Table | Key Columns & Constraints | Purpose |
|---|---|---|
| `courses` | `id`, `slug` (unique), `title`, `language_code`, `flag_emoji`, `is_active` | Language courses (`french`, `german`) |
| `units` | `id`, `course_id` (FK), `title`, `description`, `order_index`, `color_hex` (`uq_unit_order`) | Curriculum units & banner colors |
| `skills` | `id`, `unit_id` (FK), `title`, `description`, `icon_name`, `order_index` (`uq_skill_order`) | Winding path skill circles |
| `lessons` | `id`, `skill_id` (FK), `title`, `lesson_number`, `xp_reward` (`uq_lesson_number`) | Individual lessons (`2` per skill) |
| `exercises` | `id`, `lesson_id` (FK), `order_index`, `exercise_type`, `instruction`, `prompt`, `audio_text`, `hint`, `payload_json`, `answer_json` (`uq_exercise_order`) | Exercises (`5` per lesson) |
| `users` | `id`, `username` (unique), `display_name`, `avatar_color`, `active_course_id` (`SET NULL`), `xp` (indexed), `gems`, `hearts`, `hearts_updated_at`, `streak_days`, `longest_streak`, `last_activity_date`, `daily_xp_goal`, `daily_xp_today`, `daily_xp_date`, `created_at` | Learner profile & HUD metrics |
| `user_lesson_progress` | `id`, `user_id` (FK), `lesson_id` (FK), `completed_at`, `best_score`, `attempts` (`uq_user_lesson`) | Completed lessons & best scores (upserted on replay) |
| `achievements` | `id`, `code` (unique), `title`, `description`, `icon_name` | Badge catalog |
| `user_achievements` | `id`, `user_id` (FK), `achievement_id` (FK), `unlocked_at` (`uq_user_achievement`) | Unlocked badges per learner |

---

## REST API Reference

Swagger docs are available locally at `http://127.0.0.1:8000/docs`.

| Method & Endpoint | Description | Example Payload / Query |
|---|---|---|
| `GET / HEAD /health` | Server health check (`{"status": "ok"}`, accepts `HEAD` for UptimeRobot) | — |
| `GET /api/users/me` | Active learner profile + lazy heart regen & live stats | — |
| `PATCH /api/users/me/daily-goal` | Set daily XP goal (`10`–`200`) | `{"daily_xp_goal": 30}` |
| `POST /api/users/me/hearts/refill` | Refill hearts (`gems` = full for 50 gems; `practice` = +1 heart) | `{"method": "gems" \| "practice"}` |
| `POST /api/users/me/streak/simulate` | Simulate `days_ahead` (`0–30`) to test streak progression/resets | `{"days_ahead": 1}` |
| `PUT /api/users/me/course` | Switch active course (`french` ↔ `german`) | `{"course_id": 2}` |
| `GET /api/path` | Active course tree (`units → skills → lessons`) + available courses | — |
| `GET /api/lessons/{lesson_id}` | Fetch lesson exercises (`answer_json` omitted; `403` if locked) | — |
| `POST /api/lessons/{lesson_id}/check` | Grade one exercise or match pair; deducts 1 heart on wrong answer | `{"exercise_id": 1, "answer": ...}` |
| `POST /api/lessons/{lesson_id}/complete` | Complete lesson atomically, award XP/gems, update streak & badges | `{"correct_count": 5, "total_count": 5}` |
| `GET /api/leaderboard` | Ranked XP leaderboard + current user's rank | `?limit=20` (`1–100`) |
| `GET /api/achievements` | All achievements with dynamic tier `level`, `progress`, `target` | — |

---

## Gamification & Progression Rules

- **Hearts**: Max `5` hearts; wrong submits deduct `1` heart and start a `30`-minute recovery timer. At `0` hearts, `POST /check` blocks answers until you refill via **50 Gems** (`Shop` / HUD) or **+1 Practice** (`Practice Hub` / mid-lesson dialog).
- **XP & Gems**:
  - **First completion**: full `xp_reward` (`15–20 XP`) + `10` gems.
  - **Replay**: `max(5, xp_reward // 2)` (`7–10 XP`) + `5` gems.
- **Tiered Achievements** (computed dynamically in [leaderboard_service.py](backend/app/services/leaderboard_service.py)):
  - **Wildfire** (`streak_3`): `3` / `14` / `30` day streak tiers
  - **Sage** (`xp_100`): `100` / `250` / `500` XP tiers
  - **Champion** (`first_lesson`): First lesson completed → Top 3 in Bronze League (`Silver` league threshold configurable via `settings.silver_league_xp_threshold = 300`)
  - **Scholar** (`lessons_5`): `5` / `15` / `32` unique lessons completed
  - **Sharpshooter** (`perfect_lesson`): `1` / `5` / `15` lessons finished with `100%` accuracy

---

## Real vs. Mocked Features & Assumptions

| Feature Area | Implementation Status |
|---|---|
| Learning Path, 5 Exercise Types, Answer Grading & Lesson Replay | **Real backend + SQLite persistence** |
| XP, Gems, Lazy Heart Regen, Heart Deduction & Refills | **Real backend + SQLite persistence** |
| Daily XP Goal, Calendar Streaks & Streak Day Simulator | **Real backend + SQLite persistence** |
| Course Switching (`French` ↔ `German`) & Seeded Leaderboard (Cumulative XP) | **Real backend + SQLite persistence** |
| `Practice for Hearts` 2-Question Quiz (`+1` Heart) | **Real backend + SQLite persistence** |
| Dark/Light Mode, Sound/Animation/Listening Toggles & Status Emoji | **Persisted in browser `localStorage`** |
| Account Auth (`@alex_learner`, `Log Out` notice) | **Simplified seeded demo account** |
| Super Duolingo, Shop `Unlimited Hearts`, Shop `Streak Freeze` | **Mocked UI modals** |
| Practice Cards (`Target Practice`, `Speak`, `Listen`, `Mistakes`, `Words`, `Stories`), `Find/Invite friends`, Monthly Quests | **Mocked UI cards with info modals** |

### Assumptions Made
- **Single Seeded Learner Session**: No sign-up/login gate blocks evaluators; API requests resolve `@alex_learner` (`user_id = 1`) cleanly via `dependencies.py:get_current_user`.
- **Derived League, Top-3 Finishes & Single-Crown Mastery**: Rankings use cumulative `User.xp` rather than weekly reset buckets; `current_league` (`Silver` at `>= 300 XP`), `top_3_finishes` (`1` while currently Top 3), and `crowns` (`1` upon completing all lessons in a skill) are derived dynamically from current progress instead of historical tournament snapshots or 5-level crown grinding.
- **UTC Calendar Boundaries**: Daily XP resets and streak rollovers compare UTC dates (`datetime.now(timezone.utc).date()`) consistently across server endpoints and tests.
- **CORS Origin Formatting**: `CORS_ORIGINS` accepts comma-separated URLs and trims trailing `/` automatically in `config.py` (though omitting trailing `/` cleanly in Render is still recommended; starter `.env.example` files live in `backend/` and `frontend/`).
- **Ephemeral Free-Tier SQLite Resets**: Using default SQLite on Render's free Web Service persists learner data while the instance stays up (kept warm via UptimeRobot `/health`), and re-seeds cleanly via `seed_database()` whenever Render redeploys or restarts a fresh container.
- **Browser-Native Speech & Audio**: Spoken phrases use Web `SpeechSynthesis` and feedback chimes use Web Audio API with no external media CDN or API keys; devices without TTS voices still run all exercises normally.

---

## Production Deployment (Vercel + Render)

This repository deploys with **Render** hosting the FastAPI + SQLite backend (`Root Directory: backend`) and **Vercel** hosting the Next.js frontend (`Root Directory: frontend`).

### 1. Backend on Render
- **Service Type**: Web Service (`Python 3`)
- **Root Directory**: `backend`
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Health Check Path**: `/health`
- **Environment Variables**:
  - `PYTHON_VERSION` = `3.12.10`
  - `CORS_ORIGINS` = `http://localhost:3000,https://duolingo-clone-blond-one.vercel.app` *(no trailing `/`)*

### 2. Frontend on Vercel
- **Framework Preset**: `Next.js`
- **Root Directory**: `frontend`
- **Build Command / Output**: Default (`npm run build`)
- **Environment Variable**:
  - `NEXT_PUBLIC_API_URL` = `https://duolingo-clone-api-a1c9.onrender.com` *(no trailing `/`)*

### 3. Keep-Warm Monitor (Optional)
- **UptimeRobot (`HTTP(s)`)**: Ping `https://duolingo-clone-api-a1c9.onrender.com/health` every `5 minutes` (supports `HEAD` and `GET`) so the Render container remains warm during evaluation.

---

## Local Setup & Running Tests

### Prerequisites
- **Python 3.12+**
- **Node.js 20+** and **npm**

### 1. Start the Backend (`http://127.0.0.1:8000`)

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

FastAPI automatically initializes `backend/duolingo.db` and runs `seed_database()` on first boot.

### 2. Start the Frontend (`http://localhost:3000`)

In a second terminal:
```bash
cd frontend
npm install
npm run dev
```

Visit **[http://localhost:3000](http://localhost:3000)**.

### Environment Variables (Optional)

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | `sqlite:///.../backend/duolingo.db` | Override SQLAlchemy DB URL |
| `CORS_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | Allowed frontend origins |
| `NEXT_PUBLIC_API_URL` | `http://127.0.0.1:8000` | Backend API base URL for Next.js |

### Running Tests & Checks

```bash
# Backend (uses isolated temp SQLite files; never modifies dev duolingo.db)
cd backend
pytest -v

# Frontend
cd frontend
npx tsc --noEmit
npm run lint
npm run build
```

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
