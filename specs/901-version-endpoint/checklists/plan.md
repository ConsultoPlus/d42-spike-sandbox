# Plan Quality Checklist: Version endpoint

**Purpose**: check that plan.md and tasks.md cover REQ-1, follow the code and the constitution, and leave nothing open
**Created**: 2026-12-07
**Feature**: [spec.md](../spec.md), [plan.md](../plan.md), [tasks.md](../tasks.md)

**Marker Semantics**: `[x]` means the item was checked against the named files and holds. It does not mean the work is built.

## Coverage of the confirmed requirement

- [x] CHK001 REQ-1 (the only requirement in `changes/CR-901-version-endpoint/requirements.json`) is served by at least one task: T001, T002, T003 (tasks.md, "Requirement coverage")
- [x] CHK002 The acceptance line "returns 200 with the name and version in package.json" is covered: route and HTTP tests in T002, reading in T001
- [x] CHK003 The acceptance line "needs no authentication" is covered: no check is added (plan D9) and T002 tests the answer with and without an `Authorization` header
- [x] CHK004 Every task line names a `REQ-` ID (T001, T002, T003 each start with `[REQ-1]`)
- [x] CHK005 Spec scenarios 1 to 3 of story 1 and the scenario of story 2 each have a test in T001 or T002; scenario 3 uses a temporary `package.json` through `packageUrl`
- [x] CHK006 Success criteria SC-001 (with or without `DATABASE_URL`, via a throwing store, D7), SC-002 (with and without credentials) and SC-003 (`test/app.test.js` untouched, new tests in `test/version.test.js`) are each covered

## Decisions the spec left to the plan

- [x] CHK007 `package.json` missing, unreadable, or without `name` or `version`: decided (D1, fail at start, exit 1, message only), with tests
- [x] CHK008 Extra fields: decided (D2, exactly `name` and `version`, never spread), tested with `deepEqual` and a temporary file that has extra fields
- [x] CHK009 Content type: decided (D3, `application/json` through `send`), tested
- [x] CHK010 Read once or per request: decided (D4, once in `createApp`), tested by editing the file after start
- [x] CHK011 Other methods, query string, trailing slash: decided (D5, unchanged 404 fall-through, query ignored). Checked on the current code: `HEAD /version` and `GET /version/` give 404 with `application/json`, and `/health?x=1` gives 200, so the routing described is the routing that exists
- [x] CHK012 README row: decided (D10) and given its own task, T003
- [x] CHK013 No decision adds, removes or changes a confirmed requirement; spec.md and `changes/` are untouched

## Fit with the code and the constitution

- [x] CHK014 The plan quotes the code it relies on: `src/app.js:5-8, 16-20, 28, 29-31`, `src/server.js:4-13`, `package.json:2-3, 5-6, 9`, `test/app.test.js:7-19`
- [x] CHK015 The new route is consistent with `/health` (`src/app.js:20`): GET, exact `pathname`, `send`, no store, no auth
- [x] CHK016 No new dependency (principle 1): `node:fs` and `node:url` only
- [x] CHK017 Tests are `node:test` and never contain the literal name or version (principles 2 and the spec's story 1 scenario 3); no database is needed
- [x] CHK018 One change per PR (principle 3): T001 module, T002 route and start-up, T003 README; each is sized for one PR with its own tests
- [x] CHK019 The only contract change, `GET /version` from 404 to 200, is listed in the spec's "Breaking changes" (principle 5); no other route, status or shape changes
- [x] CHK020 Existing call sites of `createApp` stay valid: the second parameter is optional (`test/app.test.js:9`, `src/server.js:13`)
- [x] CHK021 No file outside `specs/901-version-endpoint/` is changed by planning; the code changes are only in tasks T001 to T003

## Ordering and open items

- [x] CHK022 Task order is sound: T001 before T002 (the route needs the reader), T003 after T002
- [x] CHK023 No `[NEEDS CLARIFICATION]` remains in plan.md or tasks.md, and no blocker against the spec: it can be built as written
- [x] CHK024 The risk of a rebase against the unmerged `origin/cr/CR-005-health-endpoint` is named in the plan and is not a dependency

## Notes

- research.md question 1 (where the living spec is recorded, and `REQ-1` itself) is not a plan matter; the plan uses `REQ-1` as confirmed and does not renumber.
