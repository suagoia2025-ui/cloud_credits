# production-deploy Specification

## Purpose
Define production deployment for Cloud Credits Hub: Vercel (Next.js), Railway (FastAPI), Supabase (Auth + PostgreSQL), environment checklists, and operator verification.

## Requirements

### Requirement: Production API startup without demo seed
The production API container SHALL run database migrations and reference catalog seed on startup but SHALL NOT run the demo seed script (`app.scripts.seed`).

#### Scenario: Railway deploy starts API
- **WHEN** production container starts
- **THEN** `migrate_v21.py` runs (including reference providers/programs) and uvicorn starts without inserting demo workspace data

#### Scenario: Local dev still seeds
- **WHEN** developer runs `docker compose up`
- **THEN** migrate and full demo seed both run for local demo data

### Requirement: Railway deployment manifest
The repository SHALL include a Railway deployment configuration for the FastAPI service with health check on `GET /health`.

#### Scenario: Railway builds from backend Dockerfile
- **WHEN** Railway deploys from the connected repository with root directory `backend/`
- **THEN** service builds `backend/Dockerfile` target `production` and exposes port from `$PORT`

### Requirement: Supabase Postgres as production database
Production API SHALL connect to Supabase PostgreSQL via `DATABASE_URL` with SSL enabled (`?sslmode=require`).

#### Scenario: Production DATABASE_URL
- **WHEN** API runs with `APP_ENV=production`
- **THEN** SQLAlchemy connects to Supabase Postgres using the configured URI

### Requirement: One-shot migration against Supabase
Operators SHALL be able to run `python -m app.scripts.migrate_v21` against Supabase Postgres before or during first deploy.

#### Scenario: Migration idempotent on Supabase
- **WHEN** migrate script runs twice against Supabase DB
- **THEN** schema and reference catalog are correct without duplicate constraint errors

### Requirement: Production environment checklist
Documentation SHALL list all required environment variables for Vercel, Railway, and Supabase with no secrets committed to git.

#### Scenario: Operator follows deploy guide
- **WHEN** operator reads `docs/deploy.md`
- **THEN** checklist covers frontend, API, and Supabase configuration

### Requirement: Production stack verification
Operators SHALL verify end-to-end production behavior after deploy.

#### Scenario: Health check
- **WHEN** operator requests `GET /health` on Railway public URL
- **THEN** response status is 200 with `{"status":"ok"}`

#### Scenario: Authenticated CRUD in production
- **WHEN** logged-in user on Vercel creates a credit account or project
- **THEN** data persists in Supabase and appears after page reload

#### Scenario: Workspace isolation in production
- **WHEN** two distinct Supabase users log in on separate browsers
- **THEN** each user sees only their own workspace data
