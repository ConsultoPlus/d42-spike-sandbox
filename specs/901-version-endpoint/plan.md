# Implementation Plan: Version endpoint

**Branch**: `cr/CR-901-version-endpoint` | **Date**: 2026-12-07 | **Spec**: [spec.md](spec.md)

## Summary

Add one read-only route, `GET /version`, that answers `200` with `{ "name", "version" }` taken from `package.json`. The values are read once, when the app is created, by a small new module `src/version.js`. `app.js` adds one route line next to `/health` and the route does not touch the store. If `package.json` cannot give a `name` and a `version`, the app is not created and the server exits 1 (the same rule as an unreachable database). Everything the spec leaves to the "how" is decided below in "Decisions"; none of it adds a requirement or changes a confirmed one.

## Technical Context

**Language/Version**: Node 24, ES modules (`package.json:5-6`: `"type": "module"`, `"engines": { "node": ">=24" }`)

**Primary Dependencies**: none new. `node:fs` and `node:url` only (constitution principle 1)

**Storage**: none. The route does not use the store (spec Assumptions)

**Testing**: `node:test`, run by `npm test` = `node --test --test-concurrency=1` (`package.json:9`)

**Target Platform**: Linux server

**Project Type**: web-service

**Performance Goals**: none stated. The file is read once, not per request

**Constraints**: every existing test passes unchanged (SC-003); no existing route, status or response shape changes (constitution principle 5)

**Scale/Scope**: one route, one module of about 20 lines, one new test file

## Code as it is now

- `src/app.js:5-8` `send(res, status, value)` writes `content-type: application/json` and `JSON.stringify(value)`; every route uses it.
- `src/app.js:16-20` `createApp(store = createStore())` returns `createServer(async (req, res) => { ... })`; routes match on `req.method` and the exact `pathname` of `new URL(req.url, "http://localhost")`. `/health` is `if (req.method === "GET" && pathname === "/health") return send(res, 200, { ok: true });`, with no store call and no auth.
- `src/app.js:28` anything unmatched is `send(res, 404, { error: "not found" })`. This is today's answer for `GET /version`.
- `src/app.js:29-31` a thrown error in the handler gives `500 { "error": "internal error" }` (or `err.status`).
- `src/server.js:4-13` start-up: `openStore` inside a `try`; on error it prints `err.message` only and `process.exit(1)`; then `createApp(store).listen(...)`. The start-up convention is "fail at start, exit 1, message only".
- `package.json:2-3` `"name": "d42-spike-sandbox"`, `"version": "0.1.0"`. These are the values to report; tests must not repeat them.
- `test/app.test.js:7-13` starts `createApp()` on port 0 in `before`, and `test/app.test.js:17-19` tests `/health` with `fetch`. New tests follow that style.
- No authentication exists anywhere in `src/`, `test/`, `test-support/` (spec Assumptions), so "needs no authentication" needs no code.

## Constitution Check

Quoting `.specify/memory/constitution.md`:

- *Small and dependency-light* - standard library only, one new module. Pass.
- *Tested* - each task carries its `node:test` tests; `npm test` passes before the PR. Nothing here touches the database. Pass.
- *One change per PR* - three tasks, one PR each (see tasks.md). Pass.
- *Specs first* - the spec has no `[NEEDS CLARIFICATION]`; the points in research.md are settled below as design, not as new requirements. Pass.
- *The API is a contract* - the one status change (404 to 200 for `GET /version`) is called out in the spec's "Breaking changes". Nothing else changes. Pass.

Re-checked after design: no change.

## Decisions

These settle the spec's Edge Cases and research.md questions 2 to 7 as design. Each follows what `/health` and the rest of `src/app.js` already do. A reviewer who wants a different answer changes this plan, not the confirmed requirement.

| # | Point | Decision | Why |
|---|---|---|---|
| D1 | `package.json` missing, unreadable, invalid JSON, or `name`/`version` not a non-empty string (research Q4) | `createApp` throws an `Error` whose message names the problem (`cannot read the app name and version from package.json: ...`). `server.js` prints the message and exits 1, before listening. No `GET /version` answer exists for this case: the app never starts | Same rule as an unreachable database (`src/server.js:6-12`, 001 FR-004): a deployment that cannot say what it is should not start, and there is no half-answer (no missing field, no null) that REQ-1's `{ name, version }` would allow |
| D2 | Other fields (research Q2) | Exactly `name` and `version`. The handler builds a new object `{ name, version }`; it never spreads `package.json` | REQ-1 writes `{ name, version }`; `package.json` also holds `scripts`, `dependencies`, etc. that must not leak. Test uses `deepEqual` |
| D3 | Content type (research Q3) | `content-type: application/json`, by using `send` like every other route | One helper, one behaviour (`src/app.js:5-8`) |
| D4 | Read once or per request (research Q5) | Once, in `createApp`, before the server is created. A later edit of `package.json` shows after a restart | A deploy restarts the process; no file read per request; D1 can only fail at start. Test: edit the file after `createApp`, the answer stays |
| D5 | Other methods, query, trailing slash (research Q6) | Unchanged routing: only `req.method === "GET" && pathname === "/version"` matches. A query string is ignored (as `/health` ignores it, since only `pathname` is compared). `POST /version`, `HEAD /version` and `/version/` stay `404 {"error":"not found"}` (`HEAD` gets the 404 status with no body, as Node does for HEAD) | No new status code (no 405) and no new method; the same fall-through as every other route |
| D6 | Where the file is found | `new URL("../package.json", import.meta.url)` from `src/version.js`, so it does not depend on the current working directory. `readAppIdentity(packageUrl = default)` takes the location as an argument so tests can point it at a temporary file | `npm start` runs from the repo root, but `node src/server.js` from elsewhere must work too. The argument is what lets tests show "nothing is hard-coded" without editing the real `package.json` |
| D7 | Store | Not used. The route is placed before the `/notes` routes and never calls `store` | Spec Assumptions: in-memory and PostgreSQL stores give the same answer; works without `DATABASE_URL` (SC-001) |
| D8 | Reading method | `readFileSync` + `JSON.parse`, not `import pkg from "../package.json" with { type: "json" }` | The JSON import fails when `app.js` is first imported (every route would be unavailable, and an unparsed stack trace), cannot take a test location, and would make D1 untestable |
| D9 | Authentication | No code. The route sits beside `/health`, outside any check, because there is none | Spec Assumptions |
| D10 | README (research Q7) | One table row for `GET /version`, in its own small task. The line "with no dependencies" is not touched (it belongs to 001 T008) | Cheap, and the route table is the API's documentation; kept out of the code task so each PR stays one change |

## Design

### Changes

1. **`src/version.js`** (new). `export function readAppIdentity(packageUrl = new URL("../package.json", import.meta.url))`:
   - `readFileSync(packageUrl, "utf8")` then `JSON.parse`; both inside one `try` that rethrows `new Error("cannot read the app name and version from package.json: " + reason)` (the `reason` is the underlying `err.message`; no path other than the file's own, no environment values).
   - Check `typeof name === "string" && name !== ""` and the same for `version`; otherwise throw the same kind of error naming the missing field.
   - Return `{ name, version }` (a fresh two-field object).
2. **`src/app.js`**: `createApp(store = createStore(), { packageUrl } = {})`. On the first line of the function, `const identity = readAppIdentity(packageUrl);` (`undefined` falls back to the default through the default parameter). Add, directly after `/health`:
   `if (req.method === "GET" && pathname === "/version") return send(res, 200, { name: identity.name, version: identity.version });`
   The second parameter is optional, so every existing call (`createApp()` in `test/app.test.js:9`, `createApp(store)` in `src/server.js:13`) is unchanged.
3. **`src/server.js`**: build the app before `listen` inside its own `try`; on error print `err.message` and `process.exit(1)`, as for the store (same message-only rule). Nothing else changes.
4. **`README.md`**: add `| GET | /version | { "name": "…", "version": "…" } from package.json |` to the route table after `/health`.

### Tests

All in a new file, `test/version.test.js`, so `test/app.test.js` stays untouched (SC-003) and a parallel change to it, such as the unmerged `origin/cr/CR-005-health-endpoint` mentioned in the spec, does not conflict. Expected values are always read from `package.json` (`JSON.parse(readFileSync(new URL("../package.json", import.meta.url)))`) or from a temporary file the test wrote itself; no test contains the literal name or version.

- `readAppIdentity` (unit, REQ-1): default location returns exactly `{ name, version }` equal to the real `package.json` (`deepEqual`, so extra fields would fail); a temporary `package.json` with other values and extra fields returns only those two other values; each of these throws with a message that includes `package.json`: file missing, not JSON, no `name`, no `version`, `name` not a string, `version` empty string.
- `GET /version` over HTTP (REQ-1): status 200; `content-type` is `application/json`; body `deepEqual` `{ name, version }` of the real `package.json`; a `createApp(undefined, { packageUrl })` on a temporary file with other values answers those (scenario 3); an `Authorization: Bearer x` header and no header give the same body (REQ-1 "no authentication", SC-002); a store whose `list`, `get` and `add` all throw does not change the answer (D7); `?x=1` still gives 200 (D5).
- Unchanged fall-through (D5): `POST /version`, `HEAD /version` and `GET /version/` give 404, and the `GET /version/` body is `{"error":"not found"}`.
- Read once (D4): after `createApp` on a temporary file, rewrite the file with another version; the answer still has the first.
- `createApp` with a bad `packageUrl` throws (D1).
- Start-up (D1): spawn `process.execPath src/server.js` with `PORT=0` and no `DATABASE_URL`, unchanged `package.json`: it listens (output has `notes API on`) and is stopped by the test. Not repeated for the failure case, which is covered at the `createApp` level, since `server.js` cannot be pointed at another `package.json` without a new switch that nothing asks for.
- SC-001 "with or without `DATABASE_URL`": the route never uses the store (D7, tested with the throwing store), so one test serves both. CI runs with `DATABASE_URL` set and the PostgreSQL tests of 001 stay as they are.
- Existing tests unchanged and green (SC-003); `npm test` is the gate.

### Risks

- `src/app.js` is also touched by `origin/cr/CR-005-health-endpoint`; the edits are on separate lines (a new `createApp` first line and one route line), so a rebase is expected to be trivial. Not a dependency.
- Throwing from `createApp` is a new failure path for every caller. Only two call sites exist (`src/server.js`, `test/app.test.js`), and `package.json` is always present in a normal checkout.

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
├── app.js          # createApp reads the identity once; GET /version
├── version.js      # new: readAppIdentity
└── server.js       # app built in a try; exit 1 with the message
test/
└── version.test.js # new: unit, HTTP and start-up tests
README.md           # one route row
```

**Structure Decision**: single project, flat `src/` as today. No `data-model.md`, `contracts/` or `quickstart.md`: the contract is one line (`GET /version` gives `200 { name, version }`) and it is written in the spec.

## Requirement coverage

| Requirement | Served by |
|---|---|
| REQ-1: 200 with `{ name, version }` from `package.json` | T001 (reading, D1, D2, D4, D6), T002 (route, D3, D5, D7, D9, tests), T003 (documented) |
| REQ-1: needs no authentication | T002 (route outside any check; tests with and without `Authorization`) |
