# API contract changes

Unchanged: `GET /notes`, `POST /notes`, `GET /notes/:id`, the error shape `{ "error": "<message>" }`.

Supersedes, for `/health` only: `specs/001-postgres-tags/contracts/api.md:3` ("Unchanged: `GET /health`, ...") and 001 FR-014 (`specs/001-postgres-tags/spec.md:88`).

## GET /health

No authentication, no query parameters used, no store access.

| Case | Status | Body |
|---|---|---|
| any `GET /health` | 200 | `{ "status": "ok", "version": "<package.json version>" }`, `content-type: application/json` |
| any other method on `/health` (for example `POST`) | 404 | `{ "error": "not found" }` (unchanged) |
| `HEAD /health` | 404 | `{ "error": "not found" }` (unchanged; the route matches `GET` only. Making `HEAD` answer 200 is out of scope) |
| `/health/` or any other path | 404 | `{ "error": "not found" }` (unchanged) |

Was: `200 { "ok": true }`. Under option A (assumed, pending Q1) the `ok` field is removed: **breaking** for clients that read it. Under option B this paragraph, the table row and the example change: the body is `{ "ok": true, "status": "ok", "version": "<…>" }`, nothing is removed, and the change is additive ("Was" becomes "`ok` is kept; `status` and `version` are added").

Example (option A): `{ "status": "ok", "version": "0.1.0" }`. Option B: `{ "ok": true, "status": "ok", "version": "0.1.0" }`.
