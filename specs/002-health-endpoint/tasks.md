# Tasks: Health endpoint reports status and version

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [contracts/api.md](contracts/api.md)
**Rule**: one task = one PR (constitution principle 3). Every task includes its tests; `npm test` passes before the PR.
**Blocked on**: nothing in the spec. Q1 (is the existing `ok` field removed or kept) is answered: kept (spec Clarifications, 2026-12-02).

## Phase 1: Setup

None. No new dependency, no CI change.

## Phase 2: Foundational

None.

## Phase 3: User Story 1 - Check that the API is up and which version runs (P1)

**Independent test**: start the API, `GET /health`, expect 200 and `{"ok":true,"status":"ok","version":"<package.json version>"}`.

- [ ] T001 [US1] Create `src/version.js` with `readVersion(url = new URL("../package.json", import.meta.url))`: `readFileSync` + `JSON.parse`, returns `version`, throws if the file is unreadable or `version` is not a non-empty string. In `src/app.js` call it once at module level and change the `/health` route (line 20) from `send(res, 200, { ok: true })` to `send(res, 200, { ok: true, status: "ok", version })`; nothing else in `src/app.js` changes (plan: Changes 1, 2). Tests: add `test/version.test.js` (the real `package.json` version; a temporary `package.json` with `"version": "9.9.9"` gives `"9.9.9"`; no `version` and a missing file throw) and change the `health` test in `test/app.test.js` to `deepEqual` `{ ok: true, status: "ok", version }` with `version` read from `package.json` in the test (no literal), plus status 200 and `content-type` `application/json`, and `POST /health`, `HEAD /health` and `GET /health/` still 404 (spec FR-001, FR-002, FR-005; US1 scenarios 1-3; Edge Cases)

## Phase 4: User Story 2 - A probe can call it with nothing but a URL (P2)

**Independent test**: `GET /health` with no headers against a store whose methods all throw: still 200 with the same body.

- [ ] T002 [US2] Add tests to `test/app.test.js` (no source change expected): `GET /health` with no headers is 200 with the body of T001; with `createApp(store)` where `store.list`, `store.get` and `store.add` all throw, `GET /health` is still 200 with the same body (spec FR-003, FR-004; US2 scenarios 1-2). Needs T001. If a test fails, fix the route in `src/app.js` in this PR

## Phase 5: Polish

- [ ] T003 Update `README.md`: the `/health` row in the routes table from `{ "ok": true }` to `{ "ok": true, "status": "ok", "version": "<package.json version>" }`: the row keeps `ok` and adds `status` and `version` (the spec's "Breaking changes": the shape changes, nothing is removed). Needs T001

## Dependencies

T001 first. T002 needs T001. T003 needs T001 and is independent of T002.

## MVP

T001 (User Story 1).

## Assessment

| Task | Size | Risk | Class | Why |
|---|---|---|---|---|
| T001 | S | high | complex | floor rule for a breaking change to a public contract: constitution principle 5 counts any response-shape change as breaking (`ok` is kept, nothing removed), and it changes the `/health` contract and supersedes 001 FR-014 ("`/health` MUST NOT change"). One new file and one route line, so S |
| T002 | S | low | simple | tests only |
| T003 | S | low | simple | README only |

Overall lane: complex (set by T001).
