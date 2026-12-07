# Feature Specification: Version endpoint

**Feature Branch**: `cr/CR-901-version-endpoint`
**Created**: 2026-12-07
**Status**: Draft
**Input**: User description: "CR-901: Add GET /version that returns the app's name and version from package.json as JSON." Source: `changes/CR-901-version-endpoint/` (request.md, requirements.md, requirements.json, confirmation.json). Confirmed requirement: REQ-1.

**What changes and why**: The API gets one new read-only route, `GET /version`. It tells a caller which app and which version answered, using the `name` and `version` that `package.json` holds, so nothing is written twice. Today `GET /version` is not a route and falls through to `404 {"error":"not found"}` (`src/app.js:28`).

**Against the living spec**: this change replaces and removes no existing requirement.

- `.specify/memory/requirements.md` and `requirements.json` do not exist in this repository (`.specify/memory/` holds only `constitution.md`). There are no `REQ-` requirements to check against. The nearest equivalent is spec 001, whose requirements are numbered `FR-001` to `FR-014`.
- Spec 001 FR-014 (`specs/001-postgres-tags/spec.md:88`) says existing behaviour not listed there "MUST NOT change". `GET /version` is not an existing route listed there, so FR-014 is not contradicted. The only existing behaviour that changes is the status of one request: `GET /version` goes from 404 to 200 (see "Breaking changes").
- `REQ-1` is the ID confirmed in `confirmation.json` (`"REQ-NEW-1": "REQ-1"`). No other file in the repository uses a `REQ-` ID, so no clash was found, but with no living spec file this could not be checked against one. See research.md, question 1.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ask the API which version is running (Priority: P1)

An operator, or any client, calls `GET /version` and gets back the app's name and version as JSON.

**Why this priority**: It is the whole request. The name and the version say which app, and which build of it, answered.

**Independent Test**: Start the API (no `DATABASE_URL` needed), `GET /version`, compare the status and the body with the `name` and `version` in `package.json`.

**Acceptance Scenarios**:

1. **Given** the API is running, **When** `GET /version`, **Then** the status is 200 and the body is JSON with `name` and `version` (REQ-1).
2. **Given** `package.json` has `"name": "d42-spike-sandbox"` and `"version": "0.1.0"`, **When** `GET /version`, **Then** the body is `{ "name": "d42-spike-sandbox", "version": "0.1.0" }` (REQ-1: "returns 200 with the name and version in package.json").
3. **Given** `package.json` holds a different name or version, **When** `GET /version`, **Then** the body shows those values: nothing is hard-coded in the endpoint or in its tests (REQ-1: "taken from package.json").

---

### User Story 2 - Call it without credentials (Priority: P2)

A client calls `GET /version` with no credentials and still gets the answer.

**Why this priority**: The confirmed acceptance criteria state it ("The endpoint needs no authentication"), and it is what lets a probe or a person with only a URL use the endpoint.

**Independent Test**: `GET /version` with no `Authorization` header or other credential.

**Acceptance Scenarios**:

1. **Given** a request with no credentials of any kind, **When** `GET /version`, **Then** the status is 200 and the body is the one of story 1 (REQ-1: "The endpoint needs no authentication").

### Edge Cases

The confirmed requirements do not settle these. They are open questions in `research.md`, not decisions of this spec:

- What `GET /version` does when `package.json` is missing, unreadable, or has no `name` or `version`.
- Whether the body carries any field besides `name` and `version`.
- Whether the response must carry `content-type: application/json`.
- Whether the values are read once at start or on every request.
- How other methods (`POST`, `HEAD`), a query string, and a trailing slash on `/version` behave.

## Requirements *(mandatory)*

### Functional Requirements

- **REQ-1** (new): The API MUST answer `GET /version` with 200 and a JSON body `{ name, version }` taken from `package.json`.
  - `GET /version` returns 200 with the `name` and `version` in `package.json`.
  - The endpoint needs no authentication.

### Breaking changes (constitution principle 5)

- `GET /version` changes from `404 {"error":"not found"}` (an unknown path, `src/app.js:28`) to `200` with a new body. No existing route, response shape or status code of a listed route changes. It is an addition, and the 404 to 200 move for this one path is called out here so it is not missed.

### Key Entities

- **App identity**: the `name` and `version` strings in `package.json`. The endpoint reports them and holds no data of its own.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A request to `GET /version`, with or without `DATABASE_URL` set, returns 200 and a body whose `name` and `version` equal those in `package.json`, in every attempt.
- **SC-002**: A request to `GET /version` with no credentials returns the same answer as one with credentials, in every attempt.
- **SC-003**: Every existing test passes unchanged.

## Assumptions

Assumptions are marked as such, not decided by the confirmed requirements. Each is also a question in `research.md`.

- **Assumption**: The response is JSON in the way the other routes are (`content-type: application/json`, `src/app.js:6-7`). REQ-1 says only "a JSON body". See research.md, question 3.
- **Assumption**: The body has exactly the two fields `name` and `version`, as REQ-1 writes `{ name, version }`. See research.md, question 2.
- **Assumption**: `GET /version` does not use the store, so the in-memory store and the PostgreSQL store give the same answer. Only REQ-1's source, `package.json`, is named.
- Authentication: the code has none at all (no `Authorization` handling, token or key anywhere in `src/`, `test/` or `test-support/`), and spec 001 lists "users and authentication" as out of scope (`specs/001-postgres-tags/spec.md:124`). "Needs no authentication" therefore holds for `/version` as for `/health`, and this change adds no authentication code or check.
- Out of scope, since the request does not ask for them: database or dependency checks, a build or commit identifier, and changing `/health`.
- Related, not part of this change: an unmerged branch, `origin/cr/CR-005-health-endpoint` (`specs/002-health-endpoint/spec.md`), also reads the version from `package.json` for `/health`. It is not on `main`. Both changes touch `src/app.js`, so one may need rebasing on the other.
