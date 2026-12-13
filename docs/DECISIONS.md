# Design Decisions

Each decision below follows the same pattern so a reader (human or automated) can see the reasoning, not only the result:

- **Context:** the problem
- **Decision:** what was chosen and where it lives in the code
- **Why:** the reasons
- **Alternatives considered:** what else was possible
- **Trade-off:** what this costs and how to change it later

Contents: [1 Service layer](#d1-routers-call-services-and-services-hold-the-rules) · [2 Error handling](#d2-one-global-error-handler) · [3 Exercise table](#d3-one-exercises-table-with-json-columns) · [4 Server-side grading](#d4-answers-are-graded-on-the-server-only) · [5 Derived locks](#d5-lock-states-are-computed-not-stored) · [6 Lazy hearts and streaks](#d6-hearts-and-streaks-are-calculated-lazily) · [7 Atomic completion](#d7-lesson-completion-is-a-single-transaction) · [8 Single user](#d8-one-seeded-demo-user) · [9 SQLite](#d9-sqlite-with-foreign-keys-and-wal) · [10 Seeding](#d10-content-as-data-and-an-idempotent-seeder) · [11 API client](#d11-one-frontend-api-client) · [12 Lesson hook](#d12-the-lesson-loop-lives-in-a-custom-hook) · [13 Audio](#d13-browser-native-audio) · [14 Answer matching](#d14-forgiving-answer-matching) · [15 Time and dates](#d15-all-dates-use-utc) · [16 Leaderboard](#d16-leaderboard-ranks-total-xp) · [17 Component size](#d17-component-granularity-on-the-frontend) · [18 Preferences](#d18-preferences-stay-in-the-browser) · [19 Models and schemas](#d19-models-and-schemas-are-separate-files-but-each-stays-a-single-module)

---

## D1. Routers call services, and services hold the rules

**Context:** Game rules (hearts, streak, XP, unlocking) must be testable and reusable, and endpoints should be easy to read.

**Decision:** Routers in `app/routers/` only declare the URL, validate input through Pydantic schemas, inject the database session and current user, and call one function in `app/services/`. All rules live in the services.

**Why:** Services can be tested without starting an HTTP server (see `tests/test_services.py`). Routers stay 20 to 70 lines. A rule exists in exactly one place.

**Alternatives considered:** Putting logic in route functions (fast to write, hard to test); adding a repository layer between services and the database (extra classes that would only forward one-line queries in a nine-table app).

**Trade-off:** Services accept a SQLAlchemy `Session`, so they are tied to SQLAlchemy. If the app grew a lot, a repository layer could be introduced then.

---

## D2. One global error handler

**Context:** Many rules can fail (locked lesson, no hearts, no gems). Repeating try/except in every route is noisy and leads to inconsistent responses.

**Decision:** Services raise `BadRequestError` (400), `ForbiddenError` (403) or `NotFoundError` (404), all subclasses of `AppError` in `exceptions.py`. A single handler in `main.py` returns `{"detail": message}` with the right status.

**Why:** Consistent error shape for the frontend (`api.ts` reads `detail`). Services stay free of HTTP concepts other than a status code attached to the error type.

**Alternatives considered:** Raising `HTTPException` inside services (couples services to FastAPI); returning result objects with error codes (more boilerplate).

**Trade-off:** Error kinds are limited to three. More can be added by adding a subclass.

---

## D3. One `exercises` table with JSON columns

**Context:** Five exercise types need different data: choices, ordered words, pairs, accepted typed answers.

**Decision:** A single table `exercises` with `exercise_type`, `payload_json` (what the learner sees) and `answer_json` (the solution). The shapes for each type are listed in `docs/DATABASE.md`. Factory functions in `data/exercise_builders.py` build correctly shaped rows.

**Why:** Loading a lesson is one query for its exercises instead of joining five tables. Adding a new type needs no migration. Keeping the visible part and the answer in separate columns makes it simple to never expose the answer.

**Alternatives considered:** One table per type (strict columns, but many joins and migrations); one wide table with many nullable columns (sparse and confusing); single-table inheritance in SQLAlchemy (more machinery than needed).

**Trade-off:** The database does not check JSON structure. Correctness relies on the builder functions and tests. A CHECK constraint on `exercise_type` or Pydantic validation on write would tighten this.

---

## D4. Answers are graded on the server only

**Context:** If the browser knew the solutions, a learner could read them with developer tools and the heart system would be pointless.

**Decision:** `ExerciseOut` has no answer field. The browser sends each answer to `POST /api/lessons/{id}/check` and receives right or wrong plus the correct answer only after answering. Hearts are deducted on the server in the same call.

**Why:** The server is the only trusted place. Hearts and grading stay consistent across tabs and devices.

**Alternatives considered:** Shipping answers to the client and grading there (fast, instant feedback, but trivially cheatable).

**Trade-off:** One network call per answer, so feedback is not instant on a slow connection. The UI shows a "checking" state to cover this.

---

## D5. Lock states are computed, not stored

**Context:** The path shows each skill as locked, available or completed.

**Decision:** No `is_unlocked` column exists. `path_service.get_learning_path` derives states from `user_lesson_progress`: a skill is completed when all its lessons are, available when the previous skill is completed, locked otherwise. Lessons unlock in order. `is_lesson_unlocked` answers "may this lesson be opened?" with an ordered list of lesson ids, without rebuilding the whole tree.

**Why:** A stored flag could drift out of date (for example, content added later). Computing from the single fact "which lessons are done" is always correct. The path is loaded in three queries using eager loading, avoiding the N+1 query problem.

**Alternatives considered:** Persisting unlock flags per user per skill (extra writes and a sync problem).

**Trade-off:** Some CPU work on every path request. At this scale it is negligible. Cached results could be added if needed.

---

## D6. Hearts and streaks are calculated lazily

**Context:** Hearts come back over time, and the daily XP and streak reset at day boundaries. A background job would add infrastructure.

**Decision:** The database stores timestamps and dates (`hearts_updated_at`, `last_activity_date`, `daily_xp_date`). On each read, the services work out the current state: `refresh_hearts` adds `elapsed // 30 minutes` hearts and moves the timestamp forward in exact 30-minute steps, so leftover minutes are not lost. `get_effective_streak` and `get_effective_daily_xp` treat stale values as expired.

**Why:** No cron, no worker, no scheduler, and it works with sleeping free-tier servers. The result is always correct at the moment of reading.

**Alternatives considered:** A scheduled job that increments hearts and resets counters (needs a running process and can miss runs).

**Trade-off:** Nothing can happen while the user is away (for example a push notification "your hearts are full"). That would need a scheduler.

---

## D7. Lesson completion is a single transaction

**Context:** Completing a lesson changes several things: progress row, XP, gems, daily XP, streak, achievements.

**Decision:** `complete_lesson` makes all the changes, flushes, evaluates achievements against the flushed state, and commits once.

**Why:** Either everything is saved or nothing is. No half-completed lesson where XP was added but progress was not recorded.

**Alternatives considered:** Separate calls from the frontend for each effect (more round trips, partial failure possible).

**Trade-off:** The completion endpoint does a lot. It is covered by `test_lesson_loop_all_exercise_types_and_replay` and the HTTP flow test.

---

## D8. One seeded demo user

**Context:** The assignment explicitly allows a default logged-in learner, and evaluators should be able to use the app immediately.

**Decision:** `dependencies.get_current_user` returns the user with id 1. All routers depend on it. Progress still persists per user in the database because every row is keyed by `user_id`.

**Why:** Zero friction for reviewers, while the data model is already multi-user (the leaderboard peers are real user rows).

**Alternatives considered:** Full registration and JWT login (more code and a harder first impression, outside the assignment's core).

**Trade-off:** Anyone with the link shares the same learner. To add real accounts, change `get_current_user` and add login routes. No other code assumes a single user.

---

## D9. SQLite with foreign keys and WAL

**Context:** The assignment requires SQLite.

**Decision:** On every connection, `PRAGMA foreign_keys=ON` (SQLite ignores foreign keys unless asked) and `PRAGMA journal_mode=WAL` (readers do not block the writer). The database path is anchored to the `backend/` folder (`BASE_DIR` in `config.py`) so starting the server from another directory does not create a second empty database. `DATABASE_URL` can point at another database such as PostgreSQL.

**Why:** Referential integrity is actually enforced, concurrency is smoother, and there is one predictable database file.

**Alternatives considered:** Default SQLite settings (silent foreign key violations).

**Trade-off:** SQLite allows only one writer at a time and, on a free host, the file is lost when the container is rebuilt. Acceptable for a demo; use a hosted database for real usage.

---

## D10. Content as data, and an idempotent seeder

**Context:** The course content (about 180 exercises) must be stored in the database, and the app must be usable on first start.

**Decision:** Content is written as plain Python data in `app/data/` (`french_course.py`, `german_course.py`), built with factory helpers. `seed_database` runs at every startup: on an empty database it inserts everything, otherwise it only adds missing units and skills and refreshes achievement text. It never deletes or rewrites learner progress.

**Why:** Content stays separate from database code, typos in exercise shapes are prevented by the builders, and redeploys are safe.

**Alternatives considered:** SQL dump or JSON fixtures (harder to review and reuse helpers), seeding only through a manual command (an extra step for reviewers).

**Trade-off:** Existing lessons that were edited in the data files are not updated in an existing database. A reset (delete the DB file) applies them. A migration tool would be needed for in-place content edits.

---

## D11. One frontend API client

**Context:** Many components call the backend.

**Decision:** `src/lib/api.ts` is the only place that uses `fetch` for backend data. It reads the base URL from `NEXT_PUBLIC_API_URL`, sets headers, disables caching, parses errors into an `ApiError`, and exposes one typed function per endpoint.

**Why:** One place to change the URL or error handling; components get typed results; stale cached data cannot show an old heart count.

**Alternatives considered:** Calling `fetch` directly in components (duplicated code); a data-fetching library such as React Query (useful, but more dependencies than needed here).

**Trade-off:** No automatic request de-duplication or background refetching. The user context refreshes explicitly after actions.

---

## D12. The lesson loop lives in a custom hook

**Context:** The lesson screen has real state: current exercise, answer, feedback status, hearts, combo counter, review round, completion.

**Decision:** `useLessonPlayer` holds this state machine. The page component renders and wires up the exercise components. Each exercise type has its own component that reports the learner's answer upward.

**Why:** Separates logic from layout and keeps exercise components small and swappable.

**Alternatives considered:** All state in the page component (a very large file); a global store (shares state that is only needed in this one screen).

**Trade-off:** The hook is long (about 380 lines) with many pieces of state. A reducer would make transitions even more explicit, and is a natural refactor.

---

## D13. Browser-native audio

**Context:** Audio is a bonus, but external audio files and paid speech APIs add cost and setup.

**Decision:** `lib/sound.ts` uses the browser's speech synthesis for phrases and the Web Audio API for success, error and completion sounds.

**Why:** No files to host, no API keys, works offline after load.

**Alternatives considered:** Recorded audio files (better quality, large and licensing work); a cloud text-to-speech API (cost, keys, latency).

**Trade-off:** Voice quality depends on the device. If no voice is installed, speech is skipped and the exercises still work.

---

## D14. Forgiving answer matching

**Context:** Learners type on keyboards that may not have accented letters, and may use curly quotes.

**Decision:** `_normalize_text` strips accents (Unicode decomposition), converts curly apostrophes, lowercases and removes punctuation before comparing. `type_answer` exercises can list several accepted answers.

**Why:** A learner who types `cafe` for `café` should not lose a heart for a keyboard limitation. Matching Duolingo's tolerant behaviour.

**Alternatives considered:** Exact string comparison (frustrating and not like the original).

**Trade-off:** Accent mistakes are not taught. It is easy to make this stricter in one function.

---

## D15. All dates use UTC

**Context:** Streaks and daily goals depend on "today".

**Decision:** The server uses the UTC calendar date everywhere. Timestamps are stored with timezone information.

**Why:** One consistent definition of a day for the whole system and for tests.

**Alternatives considered:** Per-user time zones (needs a stored zone and conversions).

**Trade-off:** A learner's streak day changes at midnight UTC, which is 5:30 am in India. Per-user time zones would be the production fix. A streak simulator exists so evaluators can test day changes immediately.

---

## D16. Leaderboard ranks total XP

**Context:** The assignment asks for a simple seeded leaderboard.

**Decision:** Learners are ranked by `users.xp` (indexed), with ties broken by lower user id for a stable order. The rank calculation is one shared function, `get_user_rank`. Seven peers are seeded.

**Why:** Simple, fast, and deterministic. Real XP gained in lessons changes the learner's position live.

**Alternatives considered:** A weekly leaderboard with resets (needs a table of XP events, which the brief does not require).

**Trade-off:** It is an all-time ranking and is labelled so. League names and top-3 finishes are derived from current values rather than stored history.

---

## D17. Component granularity on the frontend

**Context:** Some UI files are 400 to 570 lines because Tailwind class lists make JSX long.

**Decision:** Files were split where a clear single responsibility emerged (for example `StatsStrip`, `GuidebookView`, `HeartPracticeModal`, `LessonDialogs`, `SidebarIcons`), but pieces that share one piece of state (the four stats popovers, the group of settings sub-pages) were kept together.

**Why:** Splitting only where it helps avoids many tiny files with heavy prop passing.

**Alternatives considered:** One component per sub-view regardless of size.

**Trade-off:** A few files are still large. They are the next candidates to split if they grow.

---

## D18. Preferences stay in the browser

**Context:** Dark mode, sound, animations and similar toggles are personal display settings.

**Decision:** Stored in `localStorage` and read with `useSyncExternalStore`, so server-rendered HTML and the first client render match and the theme does not flash.

**Why:** These settings do not affect game state and do not need a database round trip.

**Alternatives considered:** Saving preferences in the database (would sync across devices but needs more endpoints).

**Trade-off:** Preferences do not follow the learner to another browser. Learning progress does, because it lives in the database.

---

## D19. Models and schemas are separate files, but each stays a single module

**Context:** The backend defines two distinct sets of shapes: database tables (SQLAlchemy ORM models) and API contracts (Pydantic schemas). Both could stay single flat files or be split into packages with one file per entity.

**Decision:** `models.py` (database tables) and `schemas.py` (API request and response shapes) live in separate files so internal columns such as `answer_json` and `hearts_updated_at` can never be returned by accident. Each file remains a single module rather than a multi-file package. `schemas.py` imports nothing from `models.py`, and `models.py` imports nothing from `schemas.py`, keeping both layers decoupled.

**Why:** The nine tables reference one another (`Course -> Unit -> Skill -> Lesson -> Exercise`, plus `User`, lesson progress, and achievements). Splitting them into separate entity files would require string-based relationship references, `TYPE_CHECKING` imports, and an `__init__.py` re-export layer—where circular imports typically creep in. At under 200 lines each (`191` and `185` lines), a single file for models and a single file for schemas stay fast to scan and maintain.

**Alternatives considered:** `models/` and `schemas/` packages with one file per entity. Circular imports can be managed that way too, but only with extra boilerplate and indirection that this app's size does not justify.

**Trade-off:** If the schema grows significantly (for example, 20+ tables across distinct domains), each file can be split cleanly by domain (`content`, `learner`, `achievements`) and re-exported from `__init__.py`.
