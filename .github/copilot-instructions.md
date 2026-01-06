## Purpose

Short, practical guidance for AI coding agents working on this repository.

## Big picture (what to know first)

- This is a Laravel API backend (PHP 8.x) that stores uploaded teacher files and metadata. Core code lives under `app/`, routes under `routes/`, and database assets under `database/`.
- There are two separate front-ends: an Admin Dashboard in `frontend/` (Vite + Node) and an Electron-based Classroom Viewer in `classroom_viewer/`.
- The project supports two primary dev workflows: containerized (see `docker-compose.yml`) and local (XAMPP + Composer + PHP). See `README.md` and `HOW_TO_RUN.md` for details.

## Key developer workflows & commands (copyable)

- Containerized quick start (recommended reproducible environment):

  ```bash
  docker-compose up -d
  docker-compose exec app composer install
  docker-compose exec app php artisan key:generate
  docker-compose exec app php artisan migrate --force
  docker-compose exec app php artisan db:seed --force
  ```

- Local XAMPP / Windows developer (alternate):

  ```bash
  composer install
  php artisan key:generate
  php artisan migrate
  php artisan db:seed
  php artisan serve    # serves backend at http://localhost:8000
  ```

- Frontend (Admin dashboard):
  ```bash
  cd frontend
  npm install
  npm run dev   # starts Vite at :3000
  ```

- Classroom Viewer (Electron):
  ```bash
  cd classroom_viewer
  npm install
  npm run electron:dev   # dev mode
  npm run dist            # builds Windows installer into classroom_viewer/dist
  ```

- Tests: run `./vendor/bin/phpunit` or `php artisan test` (project includes `phpunit.xml`).

## Project-specific conventions & patterns

- File storage layout (important for uploads): files are stored under `storage/app/{grade_code}/{subject_code}/teacher_{teacher_id}/{file_type}/` (see `README.md`). Use the same path logic when reading or moving files.
- `teacher_subject_grade` enforces a UNIQUE constraint on `(teacher_id, subject_id, grade_id)`; avoid creating duplicate mappings.
- API auth is token-based (login via `POST /api/auth/login`), returned token is used as `Authorization: Bearer {token}` for protected endpoints.
- Migration artifacts: Some DB schema for later phases is provided as SQL files in `database/migrations/` (e.g., `phase6_tables.sql`, `phase7_teaching_mode.sql`). When migrations fail, the repo includes `fix_migrations.ps1` and `fix_migrations.sh` to assist.

## Important files to inspect for any change

- Routes and public API: [routes/api.php](routes/api.php)
- Controllers: [app/Http/Controllers/](app/Http/Controllers/)
- Models: [app/Models/](app/Models/)
- Database SQL migration snapshots: [database/migrations/](database/migrations/)
- Docker configuration: [docker-compose.yml](docker-compose.yml) and [Dockerfile](Dockerfile)
- Frontend: [frontend/package.json](frontend/package.json)
- Classroom viewer config: [classroom_viewer/config.json](classroom_viewer/config.json)

## Integration points & external deps

- Uses Laravel (sanctum, database, filesystem). Check `composer.json` for third-party packages.
- Frontend (Admin) and Classroom Viewer run separately and communicate with the backend over HTTP(S) to API endpoints (viewer uses `apiBaseUrl` in `classroom_viewer/config.json`).
- Electron build produces a Windows installer in `classroom_viewer/dist/`.

## What to check before making changes

- Confirm whether the environment is containerized (docker-compose) or local XAMPP—commands and DB host/credentials differ.
- If touching migrations, prefer applying the SQL in `database/migrations/` for phase-specific changes and run the `fix_migrations` helper scripts if needed.
- When updating upload behavior, preserve the `storage/app/{grade}/{subject}/teacher_{id}/{file_type}` path.

## Quick examples (where to change behavior)

- Change an API route: edit [routes/api.php](routes/api.php).
- Add/modify upload handling: inspect `app/Http/Controllers/FileController` (or search `upload` in `app/`).
- Adjust viewer settings: edit `classroom_viewer/config.json` and rebuild with `npm run dist`.

## Notes for automated agents

- Prefer minimal, focused patches and run the same commands developers do locally (listed above). Do not alter unrelated files.
- Keep migrations and DB SQL edits separate and small; always document SQL changes in `database/migrations/` and update seeders if needed.

---

If anything above is incomplete or you want more examples (controller snippets, common tests, or CI steps), say which area to expand.
