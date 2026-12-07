# Implementation Plan: Version endpoint

**Branch**: `cr/CR-901-version-endpoint` | **Date**: 2026-12-07 | **Spec**: [spec.md](spec.md)

## Summary

Add one read-only route, `GET /version`, that answers `200` with `{ "name", "version" }` taken from `package.json`. The values are read once, when the app is created at start-up, by a small new module `src/version.js`. `app.js` adds one route line next to `/health`; the route does no I/O, does not touch the store, and cannot throw, so it has no error answer. If `package.json` cannot give a `name` and a `version`, the app is not created and the server exits 1 before it listens (the same rule as an unreachable database). The route keeps the exact-match routing of every other route: no `HEAD`, no `405`. The README route table gets the `/version` row in the same task as the route. Everything the spec leaves to the "how" is decided below in "Decisions"; none of it adds a requirement or changes a confirmed one.

## Plan review (send-back, 2026-12-07)

The plan reviewer (a person) sent the plan back with this comment:

> Read package.json once at start-up, and fail at start-up if name or version is missing; no 500 path. Keep the exact-match routing: no HEAD and no 405. Add the /version row to the README route table.

These three decisions are settled by the reviewer. They are not design choices of the planner and are not open to change in the tasks:

1. **Read once at start-up; fail at start-up; no 500 path** (D1, D4). `package.json` is read once, in `createApp`, which `src/server.js` calls before `listen`. If `name` or `version` is missing, start-up fails: `node src/server.js` prints the message and exits 1, and never prints the listening line. The `/version` handler does no I/O and cannot throw: it sends two strings captured at `createApp`. So `GET /version` has **no 500 answer** (and no other error answer); a start-up that failed never answers at all. "Missing" means, for each of `name` and `version`: the key is absent, or the value is not a string (number, `null`, object, array), or it is the empty string. A `package.json` that is absent, unreadable, not JSON, or not a JSON object is also a start-up failure.
2. **Exact-match routing** (D5). Only `req.method === "GET" && pathname === "/version"` matches. **No `HEAD` support and no `405`**: `HEAD /version`, `POST /version` and `GET /version/` fall through to today's `404 {"error":"not found"}`, with no `allow` header. No routing code is added for them.
3. **README row** (D10). The route table in `README.md` gets the `/version` row, in the same task as the route (T002).

What the review changed in this plan: D1, D4, D5 and D10 are marked "settled at plan review"; the no-I/O, cannot-throw and no-500 statements and their test are added; "missing" is defined for both fields; the start-up failure is now tested by running `node src/server.js` (it was untested); the exact-match routing tests also assert `HEAD` and the absence of an `allow` header; the README row moved from its own task into T002 (T003 is gone) and its text is given.

## Technical Context

**Language/Version**: Node 24, ES modules (`package.json:5-6`: `"type": "module"`, `"engines": { "node": ">=24" }`)

**Primary Dependencies**: none new. `node:fs` and `node:url` only in `src/`; `node:child_process`, `node:os`, `node:path` in the tests (constitution principle 1)

**Storage**: none. The route does not use the store (spec Assumptions)

**Testing**: `node:test`, run by `npm test` = `node --test --test-concurrency=1` (`package.json:9`). `npm ci` has run (CI does it, `.github/workflows/ci.yml`): `test/store.test.js:4` already imports `src/store.js`, which needs `pg`

**Target Platform**: Linux server

**Project Type**: web-service

**Performance Goals**: none stated. The file is read once, not per request

**Constraints**: every existing test passes unchanged (SC-003); no existing route, status or response shape changes (constitution principle 5)

**Scale/Scope**: one route, one module of about 25 lines, one new test file, one README row

## Code as it is now

- `src/app.js:5-8` `send(res, status, value)` writes `content-type: application/json` and `JSON.stringify(value)`; every route uses it.
- `src/app.js:16-20` `createApp(store = createStore())` returns `createServer(async (req, res) => { ... })`; routes match on `req.method` and the exact `pathname` of `new URL(req.url, "http://localhost")`. `/health` is `if (req.method === "GET" && pathname === "/health") return send(res, 200, { ok: true });`, with no store call and no auth.
- `src/app.js:28` anything unmatched is `send(res, 404, { error: "not found" })`. This is today's answer for `GET /version`, `HEAD /version`, `POST /version` and `GET /version/`. No route sets an `allow` header and no `405` exists anywhere in `src/`.
- `src/app.js:29-31` a thrown error in the handler gives `500 { "error": "internal error" }` (or `err.status`). The `/version` line is placed so that nothing in it can reach this (D4).
- `src/server.js:4-13` start-up: `openStore` inside a `try`; on error it prints `cannot open the store: ${err.message}` and `process.exit(1)`; then `createApp(store).listen(port, () => console.log(`notes API on http://localhost:${port}`))`. The start-up convention is "fail at start, exit 1, message only".
- `src/server.js:2`, `src/store.js:2`, `src/postgres-store.js:1` import chain: `server.js` imports `store.js`, which imports `postgres-store.js`, which does `import pg from "pg"` statically. So `node src/server.js` needs `pg` resolvable even when `DATABASE_URL` is unset (`src/store.js:6` only decides which store to build). All other imports in `src/` are relative (`./app.js`, `./notes.js`, `./tags.js`, `./store.js`) or `node:` built-ins. There is no `node_modules` in a fresh checkout until `npm ci`.
- `package.json:2-3` `"name": "d42-spike-sandbox"`, `"version": "0.1.0"`. These are the values to report; tests must not repeat them.
- `test/app.test.js:7-13` starts `createApp()` on port 0 in `before`, and `test/app.test.js:17-19` tests `/health` with `fetch`. New tests follow that style.
- `test/store.test.js:20-32` already spawns `process.execPath src/server.js` with `PORT=0` and checks `code === 1` and the output. The start-up tests here follow it.
- `README.md:14-19` route table; row format is `| GET | `/health` | `{ "ok": true }` |` (path and JSON in backticks). The `/version` row is not there.
- No authentication exists anywhere in `src/`, `test/`, `test-support/` (spec Assumptions), so "needs no authentication" needs no code.

## Constitution Check

Quoting `.specify/memory/constitution.md`:

- *Small and dependency-light* - standard library only, one new module. Pass.
- *Tested* - each task carries its `node:test` tests; `npm test` passes before the PR. Nothing here touches the database. Pass.
- *One change per PR* - two tasks, one PR each (see tasks.md). The README row ships with the route it documents in T002: "A PR implements one task's plan section and nothing else" is met, since the row is part of T002's plan section (Changes 4) and nothing else is in that PR. Pass.
- *Specs first* - the spec has no `[NEEDS CLARIFICATION]`; the points in research.md are settled below, four of them by the plan reviewer, as design and not as new requirements. Pass.
- *The API is a contract* - the one status change (404 to 200 for `GET /version`) is called out in the spec's "Breaking changes". Nothing else changes: no new status code (no 405), no new method. Pass.

Re-checked after design and after the send-back: no change.

## Decisions

These settle the spec's Edge Cases and research.md questions 2 to 7 as design. D1, D4, D5 and D10 are **settled at plan review** (see "Plan review" above): they are the plan reviewer's decisions and are not open design choices. The others follow what `/health` and the rest of `src/app.js` already do; a reviewer who wants a different answer for them changes this plan, not the confirmed requirement.

| # | Point | Decision | Why |
|---|---|---|---|
| D1 | `package.json` missing, unreadable, invalid JSON, not an object, or `name`/`version` missing (research Q4). **Settled at plan review** | Fail at start-up, no 500 path. `createApp` throws an `Error` whose message starts `cannot read the app name and version from package.json:` and names the problem. `server.js` prints `err.message` (message only) and exits 1, before listening, so no listening line is printed. "Missing" for each of `name` and `version` means: key absent, value not a string (number, `null`, object, array), or the empty string. No `GET /version` answer exists for this case: the app never starts | The reviewer's decision. It is also the rule for an unreachable database (`src/server.js:6-12`, 001 FR-004): a deployment that cannot say what it is should not start, and there is no half-answer (no missing field, no null) that REQ-1's `{ name, version }` would allow |
| D2 | Other fields (research Q2) | Exactly `name` and `version`. The handler builds a new object `{ name, version }`; it never spreads `package.json` | REQ-1 writes `{ name, version }`; `package.json` also holds `scripts`, `dependencies`, etc. that must not leak. Test uses `deepEqual` |
| D3 | Content type (research Q3) | `content-type: application/json`, by using `send` like every other route | One helper, one behaviour (`src/app.js:5-8`) |
| D4 | Read once or per request (research Q5), and the error answer. **Settled at plan review** | Read once, in `createApp`, before the server is created (so at start-up). The handler captures two strings and does no I/O: it never reads the file, calls no store, and `send` on two strings (`JSON.stringify`) cannot throw. Therefore `GET /version` has no 500 answer and no other error answer. A later edit or deletion of `package.json` shows only after a restart | The reviewer's decision: "Read package.json once at start-up ... no 500 path". A request that matches the route has already passed URL parsing (`src/app.js:19`), and the route line has nothing left that can throw, so the `catch` at `src/app.js:29-31` is unreachable from it. Test: delete or rewrite the file after `createApp`, the answer stays 200 with the original values |
| D5 | Other methods, query, trailing slash (research Q6). **Settled at plan review** | Keep the exact-match routing: only `req.method === "GET" && pathname === "/version"` matches. **No `HEAD` support and no `405`.** `POST /version`, `HEAD /version` and `GET /version/` stay `404` (`{"error":"not found"}`; `HEAD` gets the 404 status with no body, as Node does for HEAD), with no `allow` header. A query string is ignored (as `/health` ignores it, since only `pathname` is compared) | The reviewer's decision. No new status code and no new method; the same fall-through as every other route (`src/app.js:28`). No code is added for it: the decision is kept by not adding any, and by tests that fail if someone does |
| D6 | Where the file is found | `new URL("../package.json", import.meta.url)` from `src/version.js`, so it does not depend on the current working directory. `readAppIdentity(packageUrl = default)` takes the location as an argument so tests can point it at a temporary file | `npm start` runs from the repo root, but `node src/server.js` from elsewhere must work too. The argument is what lets tests show "nothing is hard-coded" without editing the real `package.json`. The same relative URL is also what lets the start-up tests run a copy of `src/` beside a temporary `package.json` without any new switch in `server.js` |
| D7 | Store | Not used. The route is placed before the `/notes` routes and never calls `store` | Spec Assumptions: in-memory and PostgreSQL stores give the same answer; works without `DATABASE_URL` (SC-001) |
| D8 | Reading method | `readFileSync` + `JSON.parse`, not `import pkg from "../package.json" with { type: "json" }` | The JSON import fails when `app.js` is first imported (every route would be unavailable, and an unparsed stack trace), cannot take a test location, and would make D1 untestable |
| D9 | Authentication | No code. The route sits beside `/health`, outside any check, because there is none | Spec Assumptions |
| D10 | README (research Q7). **Settled at plan review** | Add the `/version` row to the README route table, **in T002**, in the same PR as the route. The exact row text, placed after the `/health` row, is given in Changes 4 (it contains pipes, so it is not repeated in this table). The line "with no dependencies" is not touched (it belongs to 001 T008) | The reviewer asked for the row. It ships with the route it documents so the route table is never wrong on `main`; this is within "one task's plan section and nothing else" (constitution principle 3) because the row is part of T002's plan section |

## Design

### Changes

1. **`src/version.js`** (new). `export function readAppIdentity(packageUrl = new URL("../package.json", import.meta.url))`:
   - `readFileSync(packageUrl, "utf8")` then `JSON.parse`; both inside one `try` that rethrows `new Error("cannot read the app name and version from package.json: " + reason)` (the `reason` is the underlying `err.message`; no path other than the file's own, no environment values).
   - The parsed value must be a non-null, non-array object; otherwise throw the same kind of error (`package.json is not a JSON object`).
   - For each of `name` and `version`: `typeof value === "string" && value !== ""`; otherwise throw the same kind of error naming the field (`"version" must be a non-empty string`). This covers absent key, non-string and empty string (D1).
   - Return `{ name, version }` (a fresh two-field object).
2. **`src/app.js`**: `createApp(store = createStore(), { packageUrl } = {})`. On the first line of the function, `const identity = readAppIdentity(packageUrl);` (`undefined` falls back to the default through the default parameter). Add, directly after `/health`:
   `if (req.method === "GET" && pathname === "/version") return send(res, 200, { name: identity.name, version: identity.version });`
   The handler does no I/O and cannot throw (D4). No `HEAD` branch, no `405`, no `allow` header (D5). The second parameter is optional, so every existing call (`createApp()` in `test/app.test.js:9`, `createApp(store)` in `src/server.js:13`) is unchanged.
3. **`src/server.js`**: build the app before `listen` inside its own `try`; on error print `err.message` and `process.exit(1)`, as for the store (same message-only rule); then call `listen` with the same listening line as today. Nothing else changes, and **no new switch, flag or environment variable is added** (the start-up tests use a copy of `src/`, see Tests).
4. **`README.md`**: add this row to the route table, directly after the `/health` row (D10):

   ``| GET | `/version` | `{ "name": "…", "version": "…" }` from `package.json` | ``

### Tests

All in a new file, `test/version.test.js`, so `test/app.test.js` stays untouched (SC-003) and a parallel change to it, such as the unmerged `origin/cr/CR-005-health-endpoint` mentioned in the spec, does not conflict. Expected values are always read from `package.json` (`JSON.parse(readFileSync(new URL("../package.json", import.meta.url)))`) or from a temporary file the test wrote itself; no test contains the literal name or version.

**`readAppIdentity` (unit, T001; REQ-1, D1, D2)**
- The default location returns exactly `{ name, version }` equal to the real `package.json` (`deepEqual`, so extra fields would fail).
- A temporary `package.json` with other values and extra fields returns only those two other values.
- Each of these throws, with a message that starts `cannot read the app name and version from package.json:`: file missing; not JSON; JSON that is not an object (`null`, `[]`, `"x"`); and, for **each of `name` and `version`**, key absent, `null`, a number, an object, and the empty string. (Written as a loop over the two fields and the five bad values, so both fields get the same cases.) The message for a bad field includes the field's name.

**`GET /version` over HTTP (T002; REQ-1)**
- Status 200; `content-type` is `application/json`; body `deepEqual` `{ name, version }` of the real `package.json`.
- A `createApp(undefined, { packageUrl })` on a temporary file with other values answers those (spec scenario 3).
- An `Authorization: Bearer x` header and no header give the same body (REQ-1 "no authentication", SC-002).
- A store whose `list`, `get` and `add` all throw does not change the answer (D7).
- `GET /version?x=1` still gives 200 (D5).

**Exact-match routing (T002; D5, settled at plan review: no HEAD, no 405)**
- `HEAD /version` gives 404 (and an empty body). `POST /version` gives 404 and the body `{"error":"not found"}`, not 405. `GET /version/` gives 404 and the body `{"error":"not found"}`. For all three the response has no `allow` header (`headers.get("allow") === null`), and no test accepts 405.

**Read once, no 500 path (T002; D4, settled at plan review)**
- After `createApp` on a temporary `package.json`, the file is **rewritten** with another version and then **deleted**; `GET /version` after each still gives 200 with the values from before. Several requests are made after the deletion, and none is 500. This shows the handler does no I/O and has no error answer.

**Start-up failure at `createApp` level (T002; D1)**
- `createApp(undefined, { packageUrl })` with a temporary file that is missing, or lacks `name`, or lacks `version`, throws synchronously, so no server object is returned.

**Start-up failure by running `node src/server.js` (T002; D1, D6, settled at plan review)**

`server.js` has no switch to read another `package.json`, and none is added. The test instead runs a copy of `src/` that sits beside a temporary `package.json`; `src/version.js` finds it through `new URL("../package.json", import.meta.url)` (D6). A helper `runCopy(packageFields)`:
1. `mkdtempSync(join(tmpdir(), "version-start-"))`.
2. `cpSync(<repo>/src, <tmp>/src, { recursive: true })`.
3. Write `<tmp>/package.json` as `{ "type": "module", ...packageFields }`. The `"type": "module"` line is needed: without it Node prints a `MODULE_TYPELESS_PACKAGE_JSON` warning on stderr for the copy (checked), which would add noise to the output the test inspects.
4. `symlinkSync(<repo>/node_modules, <tmp>/node_modules, "dir")`. This is needed because of the import chain: `server.js` -> `store.js` -> `postgres-store.js` -> `import pg from "pg"` is static, so even with `DATABASE_URL` unset the copy cannot load without `pg` (checked: a copy with no `node_modules` exits 1 with `ERR_MODULE_NOT_FOUND`, which would look like a pass for an "exit 1" check and is why the test asserts the message). All other imports are relative and come with the copy. `npm ci` is the same prerequisite `test/store.test.js` already has.
5. `spawn(process.execPath, [<tmp>/src/server.js], { cwd: <tmp>, env })` with `env = { ...process.env, PORT: "0" }` and `DATABASE_URL` deleted (CI sets it), collecting stdout and stderr.
6. The temporary directory is removed in `after`.

Cases:
- **Control, valid `name` and `version`** (guards against a false pass): stdout shows `notes API on` and the test then kills the child. This also covers "the unchanged server starts".
- **No `version`** (`{ "name": "x" }`): the child exits with code `1`; stderr includes `cannot read the app name and version from package.json:` and `version`; stdout does not include `notes API on` (it never listened).
- **No `name`** (`{ "version": "1.0.0" }`): the same, with `name` in the message.
- (The remaining "missing" shapes, empty string and non-string for each field, are covered by the unit loop; the process test proves the wiring from `createApp`'s throw to exit 1 and no listening line.)

**Other**
- SC-001 "with or without `DATABASE_URL`": the route never uses the store (D7, tested with the throwing store), so one test serves both. CI runs with `DATABASE_URL` set and the PostgreSQL tests of 001 stay as they are.
- Existing tests unchanged and green (SC-003); `npm test` is the gate.

### Risks

- `src/app.js` is also touched by `origin/cr/CR-005-health-endpoint`; the edits are on separate lines (a new `createApp` first line and one route line), so a rebase is expected to be trivial. Not a dependency.
- Throwing from `createApp` is a new failure path for every caller. Only two call sites exist (`src/server.js`, `test/app.test.js`), and `package.json` is always present in a normal checkout. `test-support/notes-suite.js:5` also imports `createApp`; it calls it from the repo, where `package.json` exists.
- With `DATABASE_URL` set, the store is opened before `createApp` runs (`src/server.js:7`), so a bad `package.json` is found after the database connection; `process.exit(1)` ends the process and the connection with it. Not reordered: the start-up still fails before listening, which is what the reviewer asked.
- The start-up tests copy `src/` and symlink `node_modules`; if `src/` ever gains a non-relative import other than `pg`, it still resolves through the same symlink. If it gains a file outside `src/` that `server.js` needs, the helper would need to copy that too, and the control case would fail first.

## Project Structure

### Documentation (this feature)

```text
specs/901-version-endpoint/
├── spec.md
├── research.md
├── plan.md
├── tasks.md
└── checklists/
    └── plan.md
```

### Source Code (repository root)

```text
src/
├── app.js          # createApp reads the identity once; GET /version (no I/O, cannot throw)
├── version.js      # new: readAppIdentity
└── server.js       # app built in a try; exit 1 with the message
test/
└── version.test.js # new: unit, HTTP, routing and start-up tests
README.md           # one route row for /version
```

**Structure Decision**: single project, flat `src/` as today. No `data-model.md`, `contracts/` or `quickstart.md`: the contract is one line (`GET /version` gives `200 { name, version }`) and it is written in the spec.

## Requirement coverage

| Requirement | Served by |
|---|---|
| REQ-1: 200 with `{ name, version }` from `package.json` | T001 (reading once, "missing" rules, D1, D2, D6, D8), T002 (route with no I/O and no 500 path, start-up failure wiring, exact-match routing, README row; D3 to D5, D7, D9, D10; HTTP, routing, read-once and process tests) |
| REQ-1: needs no authentication | T002 (route outside any check; tests with and without `Authorization`) |
