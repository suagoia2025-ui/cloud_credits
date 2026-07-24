## 1. OpenSpec

- [x] 1.1 Create change `backend-v2-api`
- [x] 1.2 Write proposal.md, design.md, capability specs
- [x] 1.3 Validate change with `openspec validate backend-v2-api`

## 2. Backend Scaffold

- [x] 2.1 Create `backend/` FastAPI structure (main, config, health)
- [x] 2.2 Add requirements.txt, Dockerfile, .dockerignore
- [x] 2.3 Add docker-compose.yml (postgres + api)
- [x] 2.4 Security headers + CORS middleware

## 3. Data Layer

- [x] 3.1 SQLAlchemy models matching types/cloud.ts
- [x] 3.2 Schema bootstrap via seed script (create_all)
- [x] 3.3 Seed script from v1 mock data

## 4. API Endpoints

- [x] 4.1 GET /api/v1/dashboard with computed alerts/security
- [x] 4.2 GET /api/v1/programs with type filter

## 5. Frontend Integration

- [x] 5.1 API client with timeout and mock fallback
- [x] 5.2 Wire dashboard and directory pages
- [x] 5.3 Update .env.example

## 6. Verify

- [x] 6.1 docker-compose up --build works (requires Docker daemon)
- [x] 6.2 npm run build passes
- [x] 6.3 Manual: dashboard loads from API when env set
