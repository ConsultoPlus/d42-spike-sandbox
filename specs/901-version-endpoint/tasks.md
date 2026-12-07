# Tasks: Version endpoint

**Input**: [spec.md](spec.md), [plan.md](plan.md) (including "Plan review (send-back, 2026-12-07)")
**Rule**: one task = one PR (constitution principle 3). Every task includes its tests; `npm test` passes before the PR (`npm ci` first). Tests never contain the literal name or version: they read `package.json` or a temporary file they write.
**Send-back**: the plan reviewer settled three points: read once at start-up and fail at start-up when `name` or `version` is missing, with no 500 path; exact-match routing, no `HEAD` and no `405`; the README row. The former T003 (README) is folded into T002, so there are two tasks.

## Phase 1: Foundational

- [ ] T001 [REQ-1] Create `src/version.js` `readAppIdentity(packageUrl = new URL("../package.json", import.meta.url))`: `readFileSync` + `JSON.parse`, returns a fresh `{ name, version }` (no other field); throws an `Error` whose message starts `cannot read the app name and version from package.json:` when the file is missing, not JSON, not a JSON object, or when `name` or `version` is missing, meaning the key is absent, the value is not a string, or it is the empty string (plan: Changes 1; D1, D2, D6, D8). Add `test/version.test.js` unit tests: the default location equals `name` and `version` read from the real `package.json` (`deepEqual`); a temporary `package.json` with other values and extra fields returns only the two other values; the failure cases of the plan's Tests section throw, as a loop over `name` and `version` (absent, `null`, number, object, empty string) plus file missing, not JSON, not an object

## Phase 2: User Story 1 - Ask the API which version is running (P1)

**Independent test**: start the API with no `DATABASE_URL`, `GET /version`, compare status and body with `package.json`.

- [ ] T002 [REQ-1] [US1] [US2] Add `GET /version` in `src/app.js`, fail at start-up when the identity is missing, and document the route. (a) `createApp(store = createStore(), { packageUrl } = {})` calls `readAppIdentity(packageUrl)` once on its first line, and one route line right after `/health` sends `200 { name, version }` through `send`; the handler does no I/O, cannot throw, and has no 500 answer; no `HEAD` branch, no `405`, no `allow` header (plan: Changes 2; D2 to D5, D7, D9). (b) In `src/server.js` build the app in its own `try`, print `err.message` only and `process.exit(1)` on error, before `listen`, and add no new switch, flag or environment variable (plan: Changes 3; D1). (c) In `README.md` add the row ``| GET | `/version` | `{ "name": "…", "version": "…" }` from `package.json` | `` after the `/health` row of the route table; do not touch the "no dependencies" line, which 001 T008 owns (plan: Changes 4; D10). (d) Add tests to `test/version.test.js`: HTTP: 200, `content-type: application/json`, body `deepEqual` the real `package.json` values; other values through `packageUrl` on a temporary file (scenario 3); same answer with and without an `Authorization` header (story 2, SC-002); same answer with a store whose methods all throw (D7); `?x=1` gives 200. Exact-match routing (D5): `HEAD /version` gives 404, `POST /version` gives 404 with `{"error":"not found"}` and not 405, `GET /version/` gives 404 with `{"error":"not found"}`, and none has an `allow` header. Read once, no 500 path (D4): after `createApp` on a temporary file, rewrite it with another version, then delete it; `GET /version` still gives 200 with the original values each time, never 500. `createApp` with a missing file, or a file lacking `name` or `version`, throws (D1). Start-up by process (D1, D6): run a copy of `src/` in a temp directory beside a temp `package.json` (`"type": "module"` plus the fields under test) with `node_modules` symlinked from the repo (`server.js` imports `pg` statically through `store.js` and `postgres-store.js`), `PORT=0`, `DATABASE_URL` removed from the environment: a valid `package.json` prints `notes API on` (control; the test then stops the child); a `package.json` lacking `version`, and one lacking `name`, each exit with code 1, print `cannot read the app name and version from package.json:` naming the field, and print no `notes API on`. `test/app.test.js` and every other existing test pass unchanged (SC-003)

## Dependencies

T001 first. T002 needs T001.

## MVP

T001-T002 (the endpoint, its start-up rule and its README row, tested).

## Requirement coverage

| Requirement | Tasks |
|---|---|
| REQ-1 (200 with `{ name, version }` from `package.json`) | T001, T002 |
| REQ-1 acceptance: no authentication | T002 |

| Plan-review decision | Tasks |
|---|---|
| Read once at start-up; fail at start-up when `name` or `version` is missing (absent, non-string, empty); no 500 path | T001 (reading and the "missing" rules), T002 (read once in `createApp`, `server.js` exit 1, no-I/O test, process tests) |
| Exact-match routing: no `HEAD`, no `405` | T002 (no routing code added; `HEAD`, `POST`, `GET /version/` tests with no `allow` header) |
| README route-table row | T002 |

Every confirmed requirement (REQ-1, the only one in `changes/CR-901-version-endpoint/requirements.json`) is served by at least one task.

## Assessment

| Task | Size | Risk | Class | Why |
|---|---|---|---|---|
| T001 | S | low | simple | one pure function, unit tests with temporary files |
| T002 | M | high | complex-or-risky | floor rules: breaking change to a public contract (high) and new endpoint (medium); public contract (new route, 404 to 200), `createApp` can now throw, start-up path changes in `server.js`, tests that run `node` on a copy of `src/` with a symlinked `node_modules`; the README row adds one line and no risk |
