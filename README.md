# Duolingo Web App Clone

A full-stack clone of Duolingo's web app. A learner walks a skill path, plays lessons made of different exercise types, earns XP, keeps a streak, loses and regains hearts, and sees progress, all backed by a real database.

- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS
- **Backend:** Python + FastAPI + SQLAlchemy
- **Database:** SQLite
- **Seeded content:** a full French course (6 units, 16 skills, 32 lessons, 160 exercises) and a small German starter course (1 unit, 2 skills, 4 lessons, 20 exercises)

| | Link |
|---|---|
| Live app | https://duolingo-clone-blond-one.vercel.app |
| Backend API | https://duolingo-clone-api-a1c9.onrender.com |
| API docs (Swagger) | https://duolingo-clone-api-a1c9.onrender.com/docs |

> The backend runs on a free tier and sleeps when idle. The first request after a quiet period can take 30 to 50 seconds. If the app looks stuck on first load, wait a minute and refresh.

### Screenshots

| Learning Path (Light Mode) | Lesson Player (Word Bank + Feedback Bar) |
|---|---|
| ![Learning Path Light Mode](docs/screenshots/learning-path-light.png) | ![Lesson Word Bank Feedback](docs/screenshots/lesson-word-bank.png) |

| Unit Tree & Jump Ahead (Dark Mode) | Leaderboard & Status Picker |
|---|---|
| ![Learning Path Dark Mode](docs/screenshots/learning-path-dark.png) | ![Leaderboard and Status Picker](docs/screenshots/leaderboard-light.png) |

<details>
<summary>More views: Combo Checkpoint, Settings, Practice Hub &amp; Shop</summary>

| Mid-Lesson Streak Checkpoint | Settings &amp; Dark Mode |
|---|---|
| ![Lesson Streak Checkpoint](docs/screenshots/lesson-streak-cheer.png) | ![Settings Dark Mode](docs/screenshots/settings-dark.png) |

| Practice Hub | Gem Shop |
|---|---|
| ![Practice Hub](docs/screenshots/practice-hub-light.jpg) | ![Gem Shop](docs/screenshots/shop-light.jpg) |

</details>

---

## Contents

1. [Quick start (5 minutes)](#1-quick-start-5-minutes)
2. [Evaluator tour (3 minutes)](#2-evaluator-tour-3-minutes)
3. [Assignment checklist](#3-assignment-checklist)
4. [How the app works](#4-how-the-app-works)
5. [Game rules](#5-game-rules)
6. [Project structure](#6-project-structure)
7. [Database summary](#7-database-summary)
8. [API summary](#8-api-summary)
9. [Key design decisions](#9-key-design-decisions)
10. [What is real and what is mocked](#10-what-is-real-and-what-is-mocked)
11. [Known limitations](#11-known-limitations)
12. [Testing](#12-testing)
13. [Configuration](#13-configuration)
14. [Deployment](#14-deployment)
15. [Troubleshooting](#15-troubleshooting)
16. [Documentation index](#16-documentation-index)

---

## 1. Quick start (5 minutes)

You need **Python 3.12+** and **Node.js 20+** with npm.

### Step 1: Get the code

```bash
git clone https://github.com/JainAtishya/duolingo-clone.git
cd duolingo-clone
```

### Step 2: Start the backend (terminal 1)

Windows (PowerShell):

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

macOS / Linux:

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

What happens on first start: the backend creates `backend/duolingo.db`, creates all tables, and fills them with the courses, a demo learner and some rival learners. You should see the server listening on `http://127.0.0.1:8000`.

Check it works: open http://127.0.0.1:8000/health. You should see `{"status":"ok"}`. Open http://127.0.0.1:8000/docs to try every endpoint in the browser.

### Step 3: Start the frontend (terminal 2)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. You are logged in automatically as the demo learner `@alex_learner` (no sign-up needed).

### Step 4: Run the tests (optional)

```bash
cd backend && pytest -v          # backend tests
cd ../frontend && npx tsc --noEmit && npm run lint   # type check and lint
```

If `tsc` reports a missing `LayoutProps` type, run `npm run dev` or `npm run build` once first. Next.js generates that type automatically.

### Reset the data

Stop the backend, delete `backend/duolingo.db` (and the `-wal` / `-shm` files next to it), and start the backend again. It re-seeds itself.

---

## 2. Evaluator tour (3 minutes)

Follow these steps to see every core feature.

| Step | Do this | You should see |
|---|---|---|
| 1 | Open the home page `/` | The learning path with units, skill circles, and the top bar with streak, gems and hearts. Some skills are done, one is open, the rest are locked. |
| 2 | Click the open (green) skill, then **Start** | The lesson player opens full screen. |
| 3 | Answer a question correctly | Green feedback bar, a chime, and the progress bar fills. |
| 4 | Answer one wrongly | Red feedback bar showing the right answer. You lose 1 heart. The question comes back at the end of the lesson. |
| 5 | Finish the lesson | A lesson-complete screen with XP earned, then a streak screen. |
| 6 | Go back to the path | The next lesson is now unlocked. XP and the daily goal ring have increased. |
| 7 | Open **Settings**, then **Streak Day Simulator** and press "Simulate +1 Day" | The streak counter changes. This is how you test streak logic without waiting a real day. |
| 8 | Lose all 5 hearts in a lesson | An "out of hearts" dialog offers a gem refill (50 gems) or a practice round (+1 heart). |
| 9 | Open `/leaderboard`, `/profile`, `/quests`, `/shop`, `/practice` | Ranking, stats and achievements, daily goal, shop, practice hub. |
| 10 | Refresh the page | Everything is still there. All progress lives in the database, not in the browser. |

Exercise types you will meet: multiple choice, word bank (tap the words), match pairs, fill in the blank, and type the answer.

---

## 3. Assignment checklist

Each row maps a requirement to where it is implemented.

| Requirement | Status | Where to look |
|---|---|---|
| Learning path with locked / available / completed states | Done | `backend/app/services/path_service.py`, `frontend/src/components/path/` |
| Progress rings and a crown per skill | Done (one crown per finished skill) | `SkillNode.tsx`, `path_service.py` |
| Top HUD: course switcher, streak, gems, hearts (XP in right rail & Profile) | Done | `frontend/src/components/layout/StatsStrip.tsx`, `RightPanel.tsx` |
| Lesson player with 5 exercise types | Done | `frontend/src/components/exercises/`, `frontend/src/hooks/useLessonPlayer.ts` |
| Instant correct / incorrect feedback bar | Done | `frontend/src/app/lesson/[id]/page.tsx` |
| Lesson progress bar | Done | same page |
| Lose a heart on a wrong answer; handle running out | Done | `hearts_service.py`, `LessonDialogs.tsx` |
| XP awarded and skill progress saved on completion | Done | `lesson_service.complete_lesson` |
| Streak that grows on daily activity (testable) | Done | `streak_service.py`, Settings simulator |
| XP total and a leaderboard (seeded) | Done | `leaderboard_service.py` |
| Hearts regenerate over time or via refill | Done | `hearts_service.py` |
| Daily goal indicator | Done | Quests page, right panel, `streak_service.py` |
| Everything persists per user | Done | SQLite, see [database](#7-database-summary) |
| Content stored in the database and seeded | Done | `backend/app/seed.py`, `backend/app/data/` |
| Profile page with stats and achievements | Done | `frontend/src/app/(main)/profile/page.tsx` |
| Modals, toasts, celebratory states, mascot | Done | `LessonCompleteView.tsx`, `DuoOwl.tsx` |
| Settings placeholders | Done | `frontend/src/app/(main)/settings/page.tsx` |
| Bonus: audio | Done (browser text-to-speech + synthesized sounds) | `frontend/src/lib/sound.ts` |
| Bonus: achievements | Done (5 badges with tiers) | `leaderboard_service.py` |
| Bonus: leaderboard across seeded users | Done | `/api/leaderboard` |
| Bonus: dark mode | Done | Settings, `UserContext.tsx` |
| Bonus: responsive design | Done | Tailwind breakpoints, bottom tab bar on mobile |
| Bonus: timed / legendary mode | Placeholder card only | Practice page |
| README, schema, API overview, hosted link | Done | this file and `docs/` |

### Where to find evidence for each evaluation criterion

| Criterion | Evidence |
|---|---|
| Functionality | Evaluator tour (section 2), game rules (section 5), tests (section 12) |
| UI / UX | [Screenshots](#screenshots), live deployed app, `frontend/src/components/`, `frontend/src/app/`, Tailwind CSS tokens |
| Database design | [docs/DATABASE.md](docs/DATABASE.md): ER diagram, constraints, stored vs derived values |
| Backend / API design | [docs/API.md](docs/API.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Code quality | Typed code on both sides, thin routers, one global error handler, tests, section 9 |
| Code modularity | Layers (routers / services / models / schemas), one API client, a lesson hook, exercise components |
| Code understanding | [docs/DECISIONS.md](docs/DECISIONS.md): every major choice (`D1`–`D19`) with alternatives and trade-offs |

---

## 4. How the app works

### The big picture

```text
Browser (Next.js)
   |   fetch() calls through one file: frontend/src/lib/api.ts
   v
FastAPI backend
   routers/   -> receive the request, check the input shape, call a service
   services/  -> all game rules live here (hearts, streaks, XP, unlocking, grading)
   models.py  -> database tables (SQLAlchemy)
   v
SQLite file (backend/duolingo.db)
```

In plain words: the browser only shows things and sends clicks. The backend decides everything that matters, such as whether an answer is right, how many hearts are left, how much XP you earn and what is unlocked. This means refreshing the page or opening a second tab can never get the app out of sync.

### What happens during one lesson

1. **Open the lesson.** The browser asks `GET /api/lessons/{id}`. The backend checks the lesson is unlocked and you have hearts, then returns the exercises **without the answers**.
2. **Answer a question.** The browser sends your answer to `POST /api/lessons/{id}/check`. The backend grades it and replies with right or wrong, the correct answer, and your hearts left. A wrong answer costs one heart.
3. **Repeat** for each exercise. Questions you got wrong are added to the end of the queue as a "review" round.
4. **Finish.** The browser sends the totals to `POST /api/lessons/{id}/complete`. In one database transaction the backend saves progress, adds XP and gems, updates the streak and daily goal, and unlocks any new achievements.
5. **Refresh the top bar.** The browser reloads your profile so streak, XP and hearts are current.

### Why the answers are never sent to the browser

The lesson response is built from a schema (`ExerciseOut`) that has no answer field. Opening the browser's developer tools will not reveal solutions. Grading only happens on the server.

---

## 5. Game rules

| Rule | Value | Where defined |
|---|---|---|
| Maximum hearts | 5 | `backend/app/config.py` |
| Heart regeneration | 1 heart every 30 minutes, calculated when you next load the app | `hearts_service.py` |
| Wrong answer | -1 heart | `hearts_service.deduct_heart` |
| At 0 hearts | Answering, opening or completing lessons is blocked until you refill | `lesson_service.py` |
| Refill with gems | 50 gems restores all hearts | `hearts_service.refill_hearts` |
| Refill with practice | +1 heart after a short practice quiz | same |
| XP for a first-time lesson | the lesson's reward (15 to 20 XP) plus 10 gems | `lesson_service.complete_lesson` |
| XP for a replay | half the reward, at least 5, plus 5 gems | same |
| Streak | +1 when you complete activity on the day after your last activity; stays the same on the same day; resets to 1 after a missed day | `streak_service.py` |
| Streak display | A streak older than yesterday shows as 0 | `get_effective_streak` |
| Daily XP goal | Default 30. The UI offers 10, 20, 30, 50. The API accepts 10 to 200. | `schemas.py`, Settings |
| Skill status | Completed when all its lessons are done; available when the previous skill is completed; otherwise locked | `path_service.py` |
| Lesson unlocking | Lessons unlock strictly in order, across skills and units | `path_service.is_lesson_unlocked` |
| League | "Silver" at 300 XP or more, otherwise "Bronze" | `config.py` |
| Dates | All "today" logic uses UTC | `streak_service.py` |

Answer checking is forgiving about accents, capital letters and punctuation, so typing "cafe" is accepted for "café".

---

## 6. Project structure

```text
duolingo-clone/
├── .gitignore
├── LICENSE
├── README.md
├── docs/                    # extra documentation (see section 16)
├── backend/
│   ├── requirements.txt
│   ├── .env.example
│   ├── tests/               # test_api.py (HTTP), test_services.py (game rules)
│   └── app/
│       ├── main.py          # creates the app, CORS, error handler, seeds on startup
│       ├── config.py        # settings and game constants
│       ├── database.py      # database engine and per-request session
│       ├── dependencies.py  # "who is the current user" (always the demo learner)
│       ├── exceptions.py    # AppError, BadRequestError, ForbiddenError, NotFoundError
│       ├── models.py        # the 9 database tables
│       ├── schemas.py       # request and response shapes (what the API accepts and returns)
│       ├── seed.py          # fills an empty database; safe to run again
│       ├── data/            # course content written as plain Python data
│       ├── routers/         # thin HTTP layer: users, path, lessons, leaderboard
│       └── services/        # the business rules, one file per topic
└── frontend/
    ├── .env.example
    └── src/
        ├── app/             # pages: path, practice, leaderboard, quests, shop, profile, settings, lesson
        ├── components/      # exercises, layout, path, lesson, settings, mascot, ui
        ├── context/         # UserContext: shared user state and preferences
        ├── hooks/           # useLessonPlayer: the lesson state machine
        ├── lib/             # api.ts (all backend calls), sound.ts (audio)
        └── types/           # TypeScript types matching the backend schemas
```

Rule of thumb for finding code: a game rule is in `backend/app/services/`, an endpoint is in `backend/app/routers/`, a screen is in `frontend/src/app/`, and a reusable piece of UI is in `frontend/src/components/`.

---

## 7. Database summary

Nine tables. The full diagram and column details are in [docs/DATABASE.md](docs/DATABASE.md).

```text
courses -> units -> skills -> lessons -> exercises        (content)
users -> user_lesson_progress -> lessons                   (progress)
users -> user_achievements -> achievements                 (badges)
```

- **Content tables** (courses, units, skills, lessons, exercises) are filled by the seeder and are the same for every learner.
- **Learner tables** (users, user_lesson_progress, user_achievements) hold everything that changes: XP, hearts, streak, completed lessons, unlocked badges.
- Whether a skill is locked or open is **not stored**. It is worked out from completed lessons each time, so it can never go out of sync.
- Exercises live in one table. Each row has a type, a JSON `payload_json` (what the learner sees) and a JSON `answer_json` (the solution, never sent to the browser).

---

## 8. API summary

Base URL (local): `http://127.0.0.1:8000`. Interactive docs at `/docs`. Full request and response examples are in [docs/API.md](docs/API.md).

| Method | Path | Purpose |
|---|---|---|
| GET, HEAD | `/health` | Is the server up? |
| GET | `/api/users/me` | Profile, XP, hearts, streak, daily progress |
| PATCH | `/api/users/me/daily-goal` | Change the daily XP goal |
| POST | `/api/users/me/hearts/refill` | Refill hearts (`gems` or `practice`) |
| POST | `/api/users/me/streak/simulate` | Move the streak forward N days (testing) |
| PUT | `/api/users/me/course` | Switch course (French or German) |
| GET | `/api/path` | The whole path with locked / available / completed states |
| GET | `/api/lessons/{id}` | The exercises for a lesson (no answers) |
| POST | `/api/lessons/{id}/check` | Grade one answer |
| POST | `/api/lessons/{id}/complete` | Finish the lesson and award XP |
| GET | `/api/leaderboard` | Ranking by XP |
| GET | `/api/achievements` | All badges with progress |

Errors always look like `{"detail": "message"}`. Status codes: 400 for rule violations (out of hearts), 403 for locked lessons, 404 for missing things, 422 for malformed requests.

---

## 9. Key design decisions

One line each here. The full reasoning (alternatives and trade-offs) is in [docs/DECISIONS.md](docs/DECISIONS.md).

| # | Decision | Reason in one sentence |
|---|---|---|
| 1 | Routers call services; services hold the rules | Rules can be tested without HTTP, and endpoints stay tiny. |
| 2 | One global error handler for `AppError` | No repeated try/except; every error has the same JSON shape. |
| 3 | One `exercises` table with JSON columns | Five exercise types without five tables and joins. |
| 4 | Answers are checked on the server only | Learners cannot read solutions in the browser. |
| 5 | Lock states are computed, not stored | A stored flag can drift out of date; a computed one cannot. |
| 6 | Hearts and streaks are calculated lazily from timestamps | No background job or cron is needed. |
| 7 | Lesson completion is one database transaction | XP, streak and badges are saved together or not at all. |
| 8 | A single seeded demo user | The brief allows simplified auth, and evaluators need zero setup. |
| 9 | SQLite with foreign keys and WAL mode on | Zero setup; the URL can be swapped for PostgreSQL. |
| 10 | Course content lives in `data/` and the seeder is idempotent | Content stays separate from logic, and restarts never wipe progress. |
| 11 | Frontend talks to the backend through one `api.ts` file | One place for the base URL, headers and error handling. |
| 12 | The lesson loop is a custom hook, `useLessonPlayer` | The page stays about layout; the state machine is in one place. |
| 13 | Audio uses the browser's built-in speech and Web Audio | No audio files, API keys or downloads. |

---

## 10. What is real and what is mocked

| Area | Status |
|---|---|
| Path, 5 exercise types, grading, XP, hearts, gems, streak, daily goal | Real, saved in SQLite |
| Course switching (French / German), leaderboard ranking, achievements | Real, saved in SQLite |
| Practice quiz that gives +1 heart | Real endpoint; the quiz itself is client-side |
| Dark mode, sound, animation and message toggles | Saved in the browser (`localStorage`) |
| Login | Simplified: one demo learner, no sign-up |
| Super Duolingo, Streak Freeze, Unlimited Hearts | Placeholder screens |
| Speaking, Listening, Stories, Mistakes, Words, Target Practice | Placeholder cards |
| Friends / invites, monthly quests | Placeholders |
| Real money payments | None |

### Assumptions made

- **One learner.** A default demo learner (`alex_learner`, user id 1) is always logged in, as the brief allows. Progress is still stored per user in the database.
- **One seeded language is enough.** French is the full course; German is a small second course used to show course switching.
- **Dates use UTC.** "Today" for streaks and the daily goal is the UTC calendar date.
- **Day changes can be simulated.** A Streak Day Simulator in Settings stands in for waiting a real day.
- **Gems are mocked currency.** They are earned by finishing lessons and spent on heart refills; there is no real payment.
- **Audio uses the browser.** Speech and sounds come from the browser, so quality depends on the device.
- **Content is small and seeded.** The goal is the lesson loop and gamification, not language depth.
- **Exact UI match is approximate.** The layout, colours, feedback bar and mascot follow Duolingo's web app as closely as practical, built from scratch without copying external assets.
- **AI tools usage.** AI assistants were used during development and review to accelerate UI iteration, modular refactoring, testing, and documentation; all architecture decisions, schemas, API flows, and trade-offs are documented in `docs/DECISIONS.md`.

---

## 11. Known limitations

These are deliberate scope choices or accepted trade-offs, listed honestly.

1. **Lesson totals come from the browser.** `POST /complete` receives the counts from the client. The server limits them to the lesson's real exercise count but does not prove each answer was submitted, so a determined user could call it repeatedly to gain XP. A production fix is a `lesson_sessions` table that records checked answers.
2. **The practice refill is not verified on the server.** Asking for `method: practice` gives +1 heart without proof a quiz was taken.
3. **The leaderboard is all-time XP**, not weekly. Weekly resets would need an `xp_events` table recording when XP was earned.
4. **League and "Top 3 finishes" are derived from current XP and rank**, not stored history.
5. **Crowns:** a skill earns one crown when finished. Duolingo's five crown levels are not modelled.
6. **One user.** There is no sign-up or login. Replacing `get_current_user` in `dependencies.py` is the single place to add real authentication.
7. **Free hosting.** SQLite on a free web service is reset when the service redeploys and sleeps when idle.
8. **No migrations.** Tables are created with `create_all`; a schema change on an existing database needs a manual reset or Alembic.
9. **No frontend automated tests.** Backend rules are tested; the UI is checked by type-checking, linting and manual use.
10. **Dates use UTC**, so "midnight" for a learner in India is 5:30 am local time.

---

## 12. Testing

```bash
cd backend
pytest -v
```

Tests use a temporary SQLite file and never touch your development database.

| Test | What it proves |
|---|---|
| `test_health_and_initial_state` | The server starts, `/health` works and seeded data is correct |
| `test_full_lesson_http_flow_unlocks_next_unit` | A whole lesson over HTTP: check answers, complete, unlock the next part |
| `test_global_errors_gamification_and_course_switch` | Error format (400/403/404), refill, goal, streak simulation, course switch |
| `test_lazy_heart_regen_preserves_partial_minutes` | Hearts regenerate correctly without losing leftover minutes |
| `test_heart_deduction_and_refill_rules` | Hearts drop, refills cost gems, full hearts are rejected |
| `test_streak_increments_resets_and_lazy_reads` | Streak grows, resets after a gap and expires on read |
| `test_learning_path_unlock_progression` | Locked / available / completed transitions |
| `test_lesson_loop_all_exercise_types_and_replay` | Grading of all 5 types, first-time XP vs replay XP |
| `test_get_user_rank_tie_breaking_and_cors_parsing` | Ranking ties are deterministic; CORS origins are cleaned |
| `test_second_course_lesson_unlocks_and_completes_even_if_active_course_differs` | Secondary course lessons unlock and complete even if active course differs |

Frontend checks:

```bash
cd frontend
npx tsc --noEmit
npm run lint
npm run build
```

`npm run build` downloads the Nunito font from Google Fonts, so it needs internet access.

---

## 13. Configuration

| Variable | Where | Default | Meaning |
|---|---|---|---|
| `DATABASE_URL` | backend | `sqlite:///.../backend/duolingo.db` | Database location |
| `CORS_ORIGINS` | backend | `http://localhost:3000,http://127.0.0.1:3000` | Frontend addresses allowed to call the API (comma separated) |
| `NEXT_PUBLIC_API_URL` | frontend | `http://127.0.0.1:8000` | Where the frontend finds the backend |

For local development you do not need to set anything.

Important: the backend reads **real environment variables only**. It does not load a `.env` file by itself, so `backend/.env.example` is a reference list, not a file that is picked up automatically. Set the variables in your shell or in your hosting dashboard. The frontend is different: Next.js automatically reads `frontend/.env.local`.

---

## 14. Deployment

**Backend on Render (Web Service)**

| Setting | Value |
|---|---|
| Root directory | `backend` |
| Build command | `pip install -r requirements.txt` |
| Start command | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| Health check path | `/health` |
| `PYTHON_VERSION` | `3.12.10` |
| `CORS_ORIGINS` | comma-separated Vercel & localhost URLs without trailing slashes, e.g. `http://localhost:3000,https://duolingo-clone-blond-one.vercel.app` |

**Frontend on Vercel**

| Setting | Value |
|---|---|
| Framework | Next.js |
| Root directory | `frontend` |
| `NEXT_PUBLIC_API_URL` | your Render URL without trailing slash, e.g. `https://duolingo-clone-api-a1c9.onrender.com` |

**Optional keep-warm:** ping `/health` every 5 minutes (for example with UptimeRobot) so the free server does not sleep during review.

---

## 15. Troubleshooting

| Problem | Likely cause and fix |
|---|---|
| The page shows an error or loads forever | The backend is not running or is asleep. Open `/health` on the backend URL and wait up to a minute. |
| Browser console shows a CORS error | Add the exact frontend URL to `CORS_ORIGINS` on the backend and restart it. |
| The frontend calls the wrong server | Set `NEXT_PUBLIC_API_URL` and restart `npm run dev` (it is read at start-up and build time). |
| "You are out of hearts" | Use the refill dialog, the Shop, or the practice quiz. Or wait 30 minutes per heart. |
| A lesson is locked | Finish the earlier lessons first; unlocking is strictly in order. |
| Data looks wrong after changing code | Delete `backend/duolingo.db*` and restart to re-seed. |
| `pip` or `venv` problems on Windows | Run PowerShell as normal user and allow scripts: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`. |
| `tsc` says `LayoutProps` not found | Run `npm run dev` or `npm run build` once to generate Next.js types. |
| `npm run build` fails fetching a font | The build needs internet access for Google Fonts. |

---

## 16. Documentation index

| Document | What it explains |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Layers, request flow, frontend structure, how to add features |
| [docs/DATABASE.md](docs/DATABASE.md) | Diagram, every table and column, constraints and reasons |
| [docs/API.md](docs/API.md) | Every endpoint with example requests, responses and errors |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Each design decision: context, choice, alternatives, trade-offs |

## License

MIT, see [LICENSE](LICENSE).
