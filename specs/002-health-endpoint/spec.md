# Feature Specification: Health endpoint reports status and version

**Feature Branch**: `cr/CR-005-health-endpoint`
**Created**: 2026-12-02
**Status**: Draft
**Input**: User description: "CR-005: Add a health endpoint. What we want: `GET /health` returns `200 {"status":"ok","version":"<app version>"}`. No authentication. Out of scope: database or dependency checks."

**Reading the request against the code**: `GET /health` already exists. `src/app.js` has `if (req.method === "GET" && pathname === "/health") return send(res, 200, { ok: true });`, `test/app.test.js` asserts `{ ok: true }`, and `README.md` documents `{ "ok": true }`. The request says "add", but what it asks for is a **change of the response body** of an existing route, which is a breaking change (constitution principle 5; see "Breaking changes"). Spec 001 says `/health` "MUST NOT change" (001 FR-014) and lists it as "Unchanged" in `specs/001-postgres-tags/contracts/api.md`. This change amends that for `/health` only.

**Supersedes**: this spec (002) supersedes spec 001 FR-014 (`specs/001-postgres-tags/spec.md:88`, "Existing behaviour not listed here (title required, ids, 404 for unknown id, `/health`) MUST NOT change") and `specs/001-postgres-tags/contracts/api.md:3` ("Unchanged: `GET /health`, ...") **for `/health` only**. Everything else in 001 FR-014 and in that contract line still holds. Spec 001 is not edited; where the two disagree about `/health`, 002 wins.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Check that the API is up and which version runs (Priority: P1)

An operator, or a monitoring probe, calls `GET /health` and gets `200` with a body that says the API is up and which version of the app is running.

**Why this priority**: It is the whole request. The status says the API is up; the version says which build answered.

**Independent Test**: Start the API (no `DATABASE_URL` needed), `GET /health`, check the status code and the body.

**Acceptance Scenarios**:

1. **Given** the API is running, **When** `GET /health`, **Then** 200 and the body is `{"status":"ok","version":"<app version>"}`, as JSON.
2. **Given** the app version in `package.json` is `0.1.0`, **When** `GET /health`, **Then** `version` is `"0.1.0"`.
3. **Given** a different version in `package.json` at start, **When** `GET /health`, **Then** `version` is that value (nothing hard-coded in the endpoint or its tests). Because `src/app.js` reads the version once at load, this scenario is covered at the `readVersion(url)` level (a test points it at a temporary `package.json` with another version), not by restarting the app with a different file; see plan, Tests.

---

### User Story 2 - A probe can call it with nothing but a URL (Priority: P2)

A probe calls `GET /health` with no credentials, and the answer does not depend on the database or any other dependency.

**Why this priority**: It is what makes the endpoint usable as a probe, and it fixes the boundary the request draws ("No authentication", "Out of scope: database or dependency checks").

**Independent Test**: `GET /health` with no headers, against a store whose methods all throw: still 200.

**Acceptance Scenarios**:

1. **Given** a request with no `Authorization` header or any other credential, **When** `GET /health`, **Then** 200 with the body of story 1.
2. **Given** the store would fail on every call, **When** `GET /health`, **Then** still 200 with the body of story 1: the endpoint does not consult the store.

### Edge Cases

- Other methods on `/health` (for example `POST`), and other paths (for example `/health/`), keep today's behaviour: 404 `{"error":"not found"}`. Only the `GET /health` response changes.
- `HEAD /health` stays 404 `{"error":"not found"}`: the route matches `req.method === "GET"` only, so today's behaviour is unchanged. Making `HEAD` answer 200 (some probes use it) is out of scope for this change; it would need its own request.
- A query string on `/health` is ignored, as it is today (the route matches on `pathname`).
- The response stays JSON with `content-type: application/json`, as today.
- The in-memory store and the PostgreSQL store give the same response: the endpoint does not touch the store.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** (conditional on Q1, pending): `GET /health` MUST return 200 with the JSON body `{"status":"ok","version":"<app version>"}`. [NEEDS CLARIFICATION: Q1, whether the existing `ok` field is removed (option A) or kept next to the new fields (option B, body `{"ok":true,"status":"ok","version":"<app version>"}`). The text above is option A, the request's literal body, and is the assumed default only until Q1 is answered; it is not settled. Under option B this requirement, SC-001 and the Breaking changes section are rewritten (plan: "If Q1 = B").]
- **FR-002**: `<app version>` MUST be the `version` field of the app's `package.json`, as a string, read when the app starts.
- **FR-003**: `GET /health` MUST NOT require authentication or any credential.
- **FR-004**: `GET /health` MUST NOT check the database or any other dependency. Its answer MUST NOT depend on the store.
- **FR-005**: Behaviour not listed here MUST NOT change: all other routes, the 404 for other methods and paths on `/health`, the JSON `content-type`, the error shape `{ "error": "<message>" }`.

### Breaking changes (constitution principle 5)

`GET /health` returns `{ "ok": true }` today (`src/app.js`, `test/app.test.js`, `README.md`). With this change (option A, assumed and pending Q1):

- The body becomes `{"status":"ok","version":"<app version>"}`. The `ok` field is removed (if Q1 is answered "keep it", this becomes an additive change and this section shrinks to "a new `status` and `version`"). A client that reads `ok` stops working.
- The status code stays 200.

No client of `/health` exists in this repository: a search for `health` finds only the route in `src/app.js`, its test, the README row, and the `--health-cmd` options of the PostgreSQL service container in `.github/workflows/ci.yml`, which probe PostgreSQL and not this API. Clients outside the repository are not known.

### Key Entities

None. The endpoint reads one value (the app version) and stores nothing.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: `GET /health` on a running API returns 200 and exactly the two fields `status` (`"ok"`) and `version`, in 100% of requests (option A; pending Q1).
- **SC-002**: The returned `version` equals the `version` in `package.json` for the running build, in 100% of requests.
- **SC-003**: A request with no credentials gets the same answer as any other, and the answer is the same whichever store is in use or whether it is healthy.
- **SC-004**: Every route other than `GET /health` behaves as before: the existing tests pass unchanged, apart from the `/health` assertion.

## Assumptions

- **Where the version comes from**: `package.json` `"version": "0.1.0"` is the only version in the repository. `src/` contains no version constant and nothing reads `package.json` today. `process.env.npm_package_version` is set only when the process is started through an npm script such as `npm start` (`"start": "node src/server.js"`); running `node src/server.js` directly would have no value. Reading the file does not depend on how the process is launched. The decision and alternatives are in [research.md](research.md).
- If `package.json` cannot be read or has no `version` at start, the API fails to start (the file is read at load). The request does not say otherwise; with a repository checkout this cannot happen.
- "No authentication" is a requirement on this route only. The app has no authentication anywhere today, so nothing needs to be exempted. If authentication is added later, `/health` must stay open (FR-003).
- "Out of scope: database or dependency checks" is read as: `status` is `"ok"` whenever the process answers, and there is no `"error"` or degraded status in this change. No other status value is specified.
- The `version` value is passed through as written in `package.json` (no `v` prefix, no build metadata, no commit hash).
- Out of scope: readiness vs liveness split, extra fields (uptime, store type), and changing `package.json`'s version.

## Open questions

- **Q1 [NEEDS CLARIFICATION]**: Is the existing `ok: true` field removed or kept?

  | Option | Body | Implications |
  |---|---|---|
  | A (assumed, the request's literal text) | `{"status":"ok","version":"0.1.0"}` | Breaking for any client reading `ok`. Update `test/app.test.js` and the README row. |
  | B | `{"ok":true,"status":"ok","version":"0.1.0"}` | Not breaking. Two fields say the same thing; the body no longer matches the request's example exactly. |
