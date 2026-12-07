# Plan Quality Checklist: Version endpoint

**Purpose**: check that plan.md and tasks.md cover REQ-1, follow the code and the constitution, match the plan reviewer's send-back, and leave nothing open
**Created**: 2026-12-07 (revised after the plan review send-back of 2026-12-07)
**Feature**: [spec.md](../spec.md), [plan.md](../plan.md), [tasks.md](../tasks.md)

**Marker Semantics**: `[x]` means the item was checked against the named files and holds. It does not mean the work is built.

## Coverage of the confirmed requirement

- [x] CHK001 REQ-1 (the only requirement in `changes/CR-901-version-endpoint/requirements.json`) is served by at least one task: T001, T002 (tasks.md, "Requirement coverage")
- [x] CHK002 The acceptance line "returns 200 with the name and version in package.json" is covered: route and HTTP tests in T002, reading in T001
- [x] CHK003 The acceptance line "needs no authentication" is covered: no check is added (plan D9) and T002 tests the answer with and without an `Authorization` header
- [x] CHK004 Every task line names a `REQ-` ID (T001 and T002 each start with `[REQ-1]`)
- [x] CHK005 Spec scenarios 1 to 3 of story 1 and the scenario of story 2 each have a test in T001 or T002; scenario 3 uses a temporary `package.json` through `packageUrl`
- [x] CHK006 Success criteria SC-001 (with or without `DATABASE_URL`, via a throwing store, D7), SC-002 (with and without credentials) and SC-003 (`test/app.test.js` untouched, new tests in `test/version.test.js`) are each covered

## Decisions the spec left to the plan

- [x] CHK007 `package.json` missing, unreadable, or without `name` or `version`: decided (D1, fail at start, exit 1, message only), with tests at `createApp` level and by running `node src/server.js`
- [x] CHK008 Extra fields: decided (D2, exactly `name` and `version`, never spread), tested with `deepEqual` and a temporary file that has extra fields
- [x] CHK009 Content type: decided (D3, `application/json` through `send`), tested
- [x] CHK010 Read once or per request: decided (D4, once in `createApp`), tested by rewriting and deleting the file after start
- [x] CHK011 Other methods, query string, trailing slash: decided (D5, unchanged 404 fall-through, query ignored). Checked on the current code: `HEAD /version` gives 404 with no `allow` header and an empty body (run against a 404 handler of the same shape as `src/app.js:28`), `GET /version/` gives 404, and `/health?x=1` gives 200, so the routing described is the routing that exists
- [x] CHK012 README row: decided (D10), folded into T002 with its exact text in plan Changes 4 and tasks.md T002; the table format matches `README.md:14-19` (path and JSON in backticks)
- [x] CHK013 No decision adds, removes or changes a confirmed requirement; spec.md, research.md and `changes/` are untouched

## Plan review send-back (2026-12-07)

- [x] CHK014 plan.md has a "Plan review (send-back, 2026-12-07)" section near the top that quotes the reviewer's comment and lists the three decisions as settled by the reviewer
- [x] CHK015 D1, D4, D5 and D10 are marked "settled at plan review" in the Decisions table, and the section above the table says they are not open design choices
- [x] CHK016 Read once at start-up: `package.json` is read once in `createApp` (plan Changes 2, D4), which `src/server.js:13` calls before `listen`; tested by rewriting the file after `createApp` (T002)
- [x] CHK017 No 500 path: the plan states that the `/version` handler does no I/O and cannot throw (it sends two strings captured at `createApp`), so there is no 500 answer for `/version`; T002 tests that a file rewritten and then deleted after `createApp` still gives 200 with the original values, never 500
- [x] CHK018 "Missing" covers absent key, non-string (`null`, number, object) and empty string, for both `name` and `version` (plan D1 and Changes 1); T001 tests them as a loop over both fields; a file that is absent, not JSON, or not a JSON object also fails
- [x] CHK019 Fail at start-up is tested by running the server: T002 runs `node <copy>/src/server.js` and asserts exit code 1, the message naming the field, and no `notes API on` line, for a `package.json` without `version` and one without `name`, plus a valid control that does listen
- [x] CHK020 That process test adds no switch to `src/server.js`: it copies `src/` beside a temporary `package.json`, found through `new URL("../package.json", import.meta.url)` (D6); plan Changes 3 and T002 say no flag or environment variable is added
- [x] CHK021 The copy works with how `src/` imports: relative imports come with the copy; `server.js` -> `store.js` -> `postgres-store.js` imports `pg` statically (`src/postgres-store.js:1`), so even with no `DATABASE_URL` the copy needs `node_modules`, which the test symlinks in. Verified by running a copy: with the symlink it starts, without it it exits 1 with `ERR_MODULE_NOT_FOUND` (so the test asserts the message, not only exit 1). The temporary `package.json` carries `"type": "module"` to avoid a Node warning on stderr
- [x] CHK022 The process test runs with `PORT=0` and without `DATABASE_URL` (removed from `process.env`, since CI sets it), as `test/store.test.js:20-32` does for the existing start-up test
- [x] CHK023 Exact-match routing is kept: the plan states "no `HEAD` support and no `405`"; T002 asserts `HEAD /version` gives 404, `POST /version` gives 404 (not 405) with `{"error":"not found"}`, `GET /version/` gives 404, and no `allow` header on any of them; no routing code is added
- [x] CHK024 The README row is in T002 with the exact text ``| GET | `/version` | `{ "name": "…", "version": "…" }` from `package.json` | ``, to go after the `/health` row; the "no dependencies" line stays untouched (001 T008)
- [x] CHK025 Folding the README row into T002 respects constitution principle 3 ("A PR implements one task's plan section and nothing else"): the row is part of T002's plan section (Changes 4), and T003 no longer exists in tasks.md, the plan, or the coverage tables
- [x] CHK026 tasks.md, both Requirement coverage tables (plan.md and tasks.md, with a send-back table in tasks.md) and the Assessment table were updated for the two-task list

## Fit with the code and the constitution

- [x] CHK027 The plan quotes the code it relies on: `src/app.js:5-8, 16-20, 28, 29-31`, `src/server.js:2-13`, `src/store.js:2,6`, `src/postgres-store.js:1`, `package.json:2-3, 5-6, 9`, `test/app.test.js:7-19`, `test/store.test.js:20-32`, `README.md:14-19`
- [x] CHK028 The new route is consistent with `/health` (`src/app.js:20`): GET, exact `pathname`, `send`, no store, no auth
- [x] CHK029 No new dependency (principle 1): `node:fs` and `node:url` in `src/`; `node:child_process`, `node:os`, `node:path` only in tests
- [x] CHK030 Tests are `node:test` and never contain the literal name or version (principle 2 and the spec's story 1 scenario 3); no database is needed
- [x] CHK031 One change per PR (principle 3): T001 module, T002 route, start-up exit and README row; each is sized for one PR with its own tests
- [x] CHK032 The only contract change, `GET /version` from 404 to 200, is listed in the spec's "Breaking changes" (principle 5); no other route, status or shape changes, and no 405 is introduced
- [x] CHK033 Existing call sites of `createApp` stay valid: the second parameter is optional (`test/app.test.js:9`, `src/server.js:13`, `test-support/notes-suite.js:5`)
- [x] CHK034 No file outside `specs/901-version-endpoint/` is changed by planning; the code changes are only in tasks T001 and T002

## Ordering and open items

- [x] CHK035 Task order is sound: T001 before T002 (the route needs the reader)
- [x] CHK036 No `[NEEDS CLARIFICATION]` remains in plan.md or tasks.md, and no blocker against the spec: the reviewer's three decisions can be built as written
- [x] CHK037 The risk of a rebase against the unmerged `origin/cr/CR-005-health-endpoint` is named in the plan and is not a dependency

## Notes

- research.md question 1 (where the living spec is recorded, and `REQ-1` itself) is not a plan matter; the plan uses `REQ-1` as confirmed and does not renumber.
- spec.md "Edge Cases" and research.md still list the settled points as open questions. They were not edited (the planner does not change spec.md or research.md); the plan records the answers, four of them by the plan reviewer.
