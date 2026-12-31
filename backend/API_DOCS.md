# NakshaAI REST API Documentation

Base URL: `http://localhost:5000/api`

All responses follow a consistent JSON envelope:
```json
{ "success": true, "data": ... }
```
Errors return:
```json
{ "success": false, "error": { "message": "...", "details": ... } }
```

## Coordinate Convention (Single Source of Truth)
- Units: **feet**
- `x`: `0` (left plot boundary) → `plot.width` (right plot boundary)
- `y`: `0` (rear plot boundary) → `plot.length` (front street gate; maps to Three.js `Z`)
- `height`: ceiling elevation (maps to Three.js `Y`)

## Endpoints

### Health
- `GET /api/health` — Returns backend, PostgreSQL, and Python FastAPI status.

### Requirements
- `POST /api/requirements` — Creates a project (if `projectId` omitted) and saves complete requirements.
- `GET /api/requirements/:projectId` — Retrieves saved requirements by project UUID.
- `PUT /api/requirements/:projectId` — Partially updates requirements without losing unrelated fields.

### Plans
- `POST /api/plans/projects/:projectId/generate` — Body: `{ "count": 10 }`. Generates, validates, scores, saves, and returns ranked floor-plan candidates.
- `GET /api/plans/projects/:projectId?page=1&limit=20` — Paginated list of generated plans for a project.
- `GET /api/plans/:planId` — Retrieves one individual plan with full Three.js-compatible `floorPlanData`.
- `POST /api/plans/:planId/validate` — Runs geometry validation and updates plan status (`feasible` | `needs_improvement` | `infeasible`).

### AI Agent (via Python FastAPI)
- `POST /api/agent/message` — Body: `{ "planId": "...", "message": "Increase the master bedroom size" }`. Returns a Zod-validated architectural action (`RESIZE_ROOM`, `MOVE_ROOM`, `ADD_ROOM`, `REMOVE_ROOM`).

### Plan Modifications
- `POST /api/agent/plans/:planId/preview` — Body: `{ "action": { ... } }`. Returns proposed floor plan + validation report without saving.
- `POST /api/agent/plans/:planId/modify` — Body: `{ "action": { ... }, "confirmed": true }`. Validates, saves previous version into `plan_revisions`, and updates `plans` inside a PostgreSQL transaction.

### Revisions
- `GET /api/plans/:planId/revisions?page=1&limit=20` — Paginated revision history.
- `GET /api/plans/:planId/revisions/:revisionId` — Single revision record including `previousFloorPlanData` and `newFloorPlanData`.

### Feedback
- `POST /api/feedback` — Body: `{ "projectId", "planId", "rating": 1..5, "comment", "category" }`.
- `GET /api/feedback/:planId?page=1&limit=20` — Paginated feedback for a plan.
