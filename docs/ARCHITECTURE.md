# Architecture

This document explains how the code is organized, how a request travels through it, and where to make changes.

## 1. System overview

```text
┌──────────────────────────┐         HTTPS / JSON          ┌────────────────────────────┐
│  Browser                 │ ────────────────────────────► │  FastAPI backend           │
│  Next.js (React 19, TS)  │ ◄──────────────────────────── │  Python 3.12               │
│  Tailwind CSS            │                               │  SQLAlchemy 2.0 ORM        │
└──────────────────────────┘                               └─────────────┬──────────────┘
   hosted on Vercel                                                        │ SQL
                                                             ┌─────────────▼──────────────┐
                                                             │  SQLite (duolingo.db)      │
                                                             │  WAL mode, foreign keys ON │
                                                             └────────────────────────────┘
                                                               backend hosted on Render
```

Two independent applications that talk only through the REST API:

- `frontend/` contains no game rules. It displays state and sends user actions.
- `backend/` owns every rule and every piece of persistent state.

## 2. Backend layers

Each request passes through the same layers. Every layer has one job.

| Layer | Folder / file | Job | Must not |
|---|---|---|---|
| Entry point | `app/main.py` | Create the app, CORS, the global error handler, run seeding at startup | Contain business rules |
| Routers | `app/routers/` | Declare URLs, validate input with Pydantic, inject the database session and current user, call one service function | Contain `if` rules or SQL |
| Schemas | `app/schemas.py` | Define exactly what the API accepts and returns | Expose internal columns such as `answer_json` |
| Services | `app/services/` | All business rules: hearts, streaks, XP, unlocking, grading, ranking | Know about HTTP |
| Models | `app/models.py` | Describe database tables and relationships | Contain logic |
| Config | `app/config.py` | Settings from environment variables and game constants | Hold secrets in code |
| Database | `app/database.py` | Engine, SQLite pragmas, per-request session | |
| Seed data | `app/data/`, `app/seed.py` | Course content and first-time database fill | Run business rules |

### Services at a glance

| File | Responsibility |
|---|---|
| `hearts_service.py` | Lazy regeneration, deducting a heart, refilling with gems or practice |
| `streak_service.py` | Daily XP counter, streak updates, "effective" values that expire on read, the streak simulator |
| `path_service.py` | Builds the unit/skill/lesson tree with statuses; checks whether one lesson is unlocked |
| `lesson_service.py` | Loads a lesson, grades answers for all five types, completes a lesson atomically, unlocks achievements |
| `user_service.py` | Builds the profile response; daily goal, refill, simulate and course-switch use cases |
| `leaderboard_service.py` | Rank calculation, leaderboard, achievement progress and tiers |

### Error handling

Services raise domain errors (`BadRequestError` 400, `ForbiddenError` 403, `NotFoundError` 404), all subclasses of `AppError`. One handler in `main.py` converts any `AppError` into `{"detail": "..."}` with the right status code. Request-shape problems are handled by FastAPI and return 422.

### Database sessions and commits

`get_db()` gives each request its own session and always closes it. Write operations commit inside the service. Read endpoints commit only when a lazy update changed the user (for example hearts regenerated), which is detected with `db.is_modified(user)`.

### Current user

`dependencies.get_current_user` returns the user with id 1 (`alex_learner`). Every router depends on it. Adding real authentication means changing this one function.

## 3. Request lifecycle example: answering a question

`POST /api/lessons/12/check` with `{"exercise_id": 58, "answer": "Bonjour"}`:

1. FastAPI validates the body against `AnswerCheckRequest` (422 if malformed).
2. `get_db` opens a session; `get_current_user` loads the learner.
3. The router calls `check_exercise_answer(db, user, 12, 58, "Bonjour")`.
4. The service loads the exercise, refreshes hearts, rejects if hearts are 0.
5. `_evaluate_answer` picks the grading rule for the exercise type and compares normalized text.
6. If wrong, `deduct_heart` lowers hearts (and starts the regeneration timer if hearts were full).
7. If the user object changed, the service commits.
8. The router returns `AnswerCheckResponse`: correctness, correct answer, hearts remaining, out-of-hearts flag.
9. If anything raised an `AppError`, the global handler formats the error response.

## 4. Frontend structure

| Folder | Contents |
|---|---|
| `src/app/` | Next.js App Router pages. `(main)/` is a route group sharing the three-column layout (sidebar, content, right panel). `lesson/[id]` sits outside it so the lesson is full screen. |
| `src/components/exercises/` | One component per exercise type |
| `src/components/layout/` | Sidebar, bottom bar, stats strip and popovers, right panel, streak modal |
| `src/components/path/` | Learning path, skill node, guidebook |
| `src/components/lesson/` | Lesson complete view and dialogs (exit, out of hearts) |
| `src/components/settings/`, `practice/`, `mascot/`, `ui/` | Settings views, heart practice modal, the owl mascot, shared button and modal |
| `src/context/UserContext.tsx` | Holds the current user and the preferences (dark mode, sound, etc.) |
| `src/hooks/useLessonPlayer.ts` | The lesson state machine |
| `src/lib/api.ts` | The only place that calls `fetch` for backend data |
| `src/lib/sound.ts` | Text-to-speech and feedback sounds |
| `src/types/index.ts` | TypeScript types mirroring the backend schemas |

### State on the frontend

- **Server state** (user, path, lesson) is fetched from the API with caching disabled so the top bar always shows the database values.
- **User context** keeps the profile available to every component, and refreshes after actions that change it.
- **Preferences** (dark mode, sounds, animations) are stored in `localStorage`, read through `useSyncExternalStore` to avoid a flash of the wrong theme on load.
- **Lesson state** is local to the lesson page and managed by `useLessonPlayer`.

### The lesson state machine (`useLessonPlayer`)

```text
load lesson ──► idle ──submit──► checking ──► correct ──next──► idle (next exercise)
                 ▲                    └─────► incorrect ─next─► idle (failed exercise queued again at the end)
                 │
                 └── last exercise ──► complete request ──► results screen
```

Extras handled by the hook: a combo counter with cheer screens at 3 and 5 correct in a row, a "review" round for missed exercises, out-of-hearts recovery in the middle of a lesson, and sound effects.

## 5. Configuration and environments

| Environment | Backend | Frontend |
|---|---|---|
| Local | `uvicorn app.main:app --reload` on port 8000, SQLite file in `backend/` | `npm run dev` on port 3000 |
| Production | Render web service, root `backend` | Vercel project, root `frontend` |

See the README, section 13, for variables.

## 6. How to extend the app

**Add a new exercise type**

1. Add the type name to `ExerciseType` in `schemas.py`.
2. Add a grading branch in `_evaluate_answer` in `lesson_service.py`.
3. Add a builder function in `data/exercise_builders.py` and use it in course data.
4. Create a component in `frontend/src/components/exercises/` and render it in the lesson page.
5. Add the type to `frontend/src/types/index.ts`.
6. Add a grading test in `tests/test_services.py`.

**Add a new language course**

1. Create `data/<language>_course.py` following `german_course.py`.
2. Register it in `seed.py` (`seed_database`) next to the others.
3. Restart the backend. `_sync_missing_curriculum` adds it without touching existing progress.
4. Add practice drill questions in `HeartPracticeModal.tsx` if you want the heart-practice quiz in that language.

**Add real authentication**

1. Add a password hash and email columns to `users`.
2. Add login and register routes that issue a token.
3. Change `get_current_user` in `dependencies.py` to read and verify the token.
4. Remove the single-user assumption in the frontend `UserContext`.

**Add weekly leaderboards**

1. Add an `xp_events` table (`user_id`, `amount`, `created_at`).
2. Insert a row in `record_daily_activity`.
3. Sum events from the start of the week in `leaderboard_service`.

## 7. Quality practices in the codebase

- Routers are 20 to 70 lines and contain no rules.
- Strict typing on both sides: Python type hints and Pydantic models; TypeScript types in `types/index.ts`.
- Single source for constants (`config.py`) and for backend calls (`api.ts`).
- Tests isolate the database with temporary files.
- Dependencies are pinned to compatible ranges in `requirements.txt` and `package.json`.
- `models.py` and `schemas.py` are separate on purpose (internal columns never reach the API), and each stays one module to avoid circular-import boilerplate across tightly related tables. See D19 in [DECISIONS.md](DECISIONS.md).
