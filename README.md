# NakshaAI — AI-Assisted 2D & 3D House Floor-Plan Planning System

## Architecture

```
React Frontend (frontend/)
        |
        | REST API (HTTP/JSON)
        v
Node.js + Express Backend (backend/)
   |                        |
   v                        v
PostgreSQL (database/)   Python FastAPI AI Service (ai-model/)
```

## Project Structure

- `frontend/` — React + Vite + Tailwind + Three.js application (all existing UI, 2D Sheet viewer, 3D walk-in viewer, Light/Dark theme preserved).
  - `src/api/nakshaApi.js` — REST client communicating only with Node.js backend.
  - `src/utils/floorPlanAdapter.js` — Maps backend coordinate format (`x, y, width, length`) to viewer format (`x, z, w, d`).
- `backend/` — Node.js + Express.js (JavaScript, CommonJS) backend with Zod validation, Helmet, CORS, rate limiting, `pg` connection pooling, and transactional revision history.
  - `src/config/` — `env.js`, `db.js`, `migrate.js`
  - `src/middleware/` — `errorHandler.js`, `validateRequest.js`, `rateLimiter.js`
  - `src/validators/` — Zod schemas for requirements, plans, AI actions, and feedback
  - `src/repositories/` — Parameterized PostgreSQL queries (`projects`, `requirements`, `plans`, `plan_revisions`, `feedback`)
  - `src/engines/` — `floorPlanEngine.js` (procedural + constraint-based) and `validationEngine.js`
  - `src/services/` — Business logic & FastAPI HTTP client (`aiServiceClient.js`)
  - `src/controllers/` & `src/routes/` — REST API endpoints documented in `backend/API_DOCS.md`
  - `tests/workflow.test.js` — Automated 15-step end-to-end test suite
- `database/` — `schema.sql` and `migrations/001_initial_schema.sql`
- `ai-model/` — Python FastAPI inference service (`app/main.py`, `app/schemas.py`, `app/adapter.py`), plus `models/`, `training/`, `dataset/`

## Windows Setup Instructions

### 1. PostgreSQL Database
Install PostgreSQL 15+ (if not installed) and create the `naksha_ai` database:
```powershell
psql -U postgres -c "CREATE DATABASE naksha_ai;"
```
Configure `backend/.env` (copy from `backend/.env.example`) with your PostgreSQL credentials, then run migrations:
```powershell
cd D:\FYP\AI-Assisted-3D-house-planning\backend
npm install
npm run migrate
```

### 2. Node.js + Express Backend
```powershell
cd D:\FYP\AI-Assisted-3D-house-planning\backend
npm run dev
```
Runs on `http://localhost:5000`. Health check: `GET http://localhost:5000/api/health`.

### 3. Python FastAPI AI Service
```powershell
cd D:\FYP\AI-Assisted-3D-house-planning\ai-model
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
Runs on `http://127.0.0.1:8000`. Health check: `GET http://127.0.0.1:8000/health`.

> **Note:** `ai-model/app/adapter.py` is a clearly labeled temporary rule-based development adapter. It is **not** a trained AI model yet. Place your custom-trained model artifacts in `ai-model/models/`.

### 4. React Frontend
```powershell
cd D:\FYP\AI-Assisted-3D-house-planning\frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`.

### 5. Running the Automated 15-Step Backend Tests
```powershell
cd D:\FYP\AI-Assisted-3D-house-planning\backend
npm test
```
Tests run against the actual Express app, Zod validators, generation/validation engines, and `database/schema.sql` SQL statements via `pg-mem` (and a local mock FastAPI server for isolated test runs).
