# Tasks: Version endpoint

**Input**: [spec.md](spec.md), [plan.md](plan.md)
**Rule**: one task = one PR (constitution principle 3). Every task includes its tests; `npm test` passes before the PR. Tests never contain the literal name or version: they read `package.json` or a temporary file they write.

## Phase 1: Foundational

- [ ] T001 [REQ-1] Create `src/version.js` `readAppIdentity(packageUrl = new URL("../package.json", import.meta.url))`: `readFileSync` + `JSON.parse`, returns a fresh `{ name, version }` (no other field); throws an `Error` whose message starts `cannot read the app name and version from package.json:` when the file is missing, not JSON, or `name` or `version` is not a non-empty string (plan: Changes 1; D1, D2, D6, D8). Add `test/version.test.js` unit tests: the default location equals `name` and `version` read from the real `package.json` (`deepEqual`); a temporary `package.json` with other values and extra fields returns only the two other values; the six failure cases of the plan's Tests section throw

## Phase 2: User Story 1 - Ask the API which version is running (P1)

**Independent test**: start the API with no `DATABASE_URL`, `GET /version`, compare status and body with `package.json`.

- [ ] T002 [REQ-1] [US1] [US2] Add `GET /version` in `src/app.js`: `createApp(store = createStore(), { packageUrl } = {})` calls `readAppIdentity(packageUrl)` once, and a route line right after `/health` sends `200 { name, version }` through `send` (plan: Changes 2; D2 to D5, D7, D9). In `src/server.js` build the app in its own `try`, print `err.message` only and `process.exit(1)` on error (plan: Changes 3; D1). Add HTTP tests to `test/version.test.js`: 200, `content-type: application/json`, body `deepEqual` the real `package.json` values; other values through `packageUrl` on a temporary file (scenario 3); same answer with and without an `Authorization` header (story 2, SC-002); same answer with a store whose methods all throw (D7); `?x=1` gives 200; `POST /version`, `HEAD /version` and `GET /version/` give 404 (D5); the file edited after `createApp` does not change the answer (D4); `createApp` with a bad `packageUrl` throws (D1); `node src/server.js` with `PORT=0` and no `DATABASE_URL` starts. `test/app.test.js` and every other existing test pass unchanged (SC-003)

## Phase 3: Polish

- [ ] T003 [REQ-1] Update `README.md`: add one row for `GET /version` (`{ "name": "…", "version": "…" }` from `package.json`) to the route table, after `/health` (plan: Changes 4; D10). Do not touch the "no dependencies" line, which 001 T008 owns. No test; `npm test` still passes

## Dependencies

T001 first. T002 needs T001. T003 needs T002 (the route must exist before it is documented).

## MVP

T001-T002 (the endpoint, tested). T003 is documentation.

## Requirement coverage

| Requirement | Tasks |
|---|---|
| REQ-1 (200 with `{ name, version }` from `package.json`) | T001, T002, T003 |
| REQ-1 acceptance: no authentication | T002 |

Every confirmed requirement (REQ-1, the only one in `changes/CR-901-version-endpoint/requirements.json`) is served by at least one task.

## Assessment

| Task | Size | Risk | Class | Why |
|---|---|---|---|---|
| T001 | S | low | simple | one pure function, unit tests with temporary files |
| T002 | M | medium | complex-or-risky | public contract (new route, 404 to 200), `createApp` can now throw, start-up path |
| T003 | S | low | simple | README only |
