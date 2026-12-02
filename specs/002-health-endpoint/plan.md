# Implementation Plan: Health endpoint reports status and version

**Branch**: `cr/CR-005-health-endpoint` | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-health-endpoint/spec.md`

## Summary

Change the body of the existing `GET /health` from `{ "ok": true }` to `{"status":"ok","version":"<app version>"}`, where the version is the `version` in `package.json`, read once at start. No authentication, no store or dependency check. Today the route is one line in `src/app.js`; nothing in `src/` reads a version.

**Blocked on Q1** (spec, Open questions): whether `ok` is removed or kept. This plan assumes the request's literal body (option A, `ok` removed) as a default, pending the owner's answer. If the owner answers B, more than the body changes: see "If Q1 = B" below.

This change supersedes spec 001 FR-014 (`specs/001-postgres-tags/spec.md:88`) and `specs/001-postgres-tags/contracts/api.md:3` for `/health` only (spec.md, Reading the request against the code).

## Technical Context

**Language/Version**: Node 24, ES modules (`package.json`: `"engines": { "node": ">=24" }`, `"type": "module"`)

**Primary Dependencies**: none added. Only `node:fs` from the standard library (constitution principle 1).

**Storage**: N/A. The endpoint does not touch the store (spec FR-004).

**Testing**: `node:test` (`npm test` = `node --test --test-concurrency=1`)

**Target Platform**: Linux server

**Project Type**: web-service

**Performance Goals**: none stated. The version is read once at load, so a request does no file I/O.

**Constraints**: all other routes and error shapes unchanged (spec FR-005)

**Scale/Scope**: one route, one new file of a few lines

## Constitution Check

Quoting `.specify/memory/constitution.md`:

- *Small and dependency-light* - no dependency added; `node:fs` only. Pass.
- *Tested* - T001 and T002 carry `node:test` tests. The change needs no database. Pass.
- *One change per PR* - three tasks, one PR each. Pass.
- *Specs first* (principle 4: "Anything the request doesn't settle is a `[NEEDS CLARIFICATION]`, never a guess") - **pending Q1**. FR-001 is conditional on Q1; option A is the assumed default, worded as pending, not as settled. T001 must not be started until Q1 is answered or the owner accepts option A.
- *The API is a contract* - the body change is listed in the spec's "Breaking changes" (under option A). Pass for A; under B the change is additive and the section shrinks (see "If Q1 = B").

Re-checked after design: no change. Principle 4 stays pending Q1.

## Design

### Code as it is now, and what changes

- `src/app.js` line 20: `if (req.method === "GET" && pathname === "/health") return send(res, 200, { ok: true });`. It sits before the store routes, uses `pathname` only (so a query string is ignored) and does not call `store`. Unknown methods and paths fall to `send(res, 404, { error: "not found" })`. All of this stays.
- `package.json`: `"version": "0.1.0"`, `"type": "module"`, `"start": "node src/server.js"`. It is the only version in the repository. `package-lock.json` also says `0.1.0` but is generated from `package.json`.
- `src/server.js`: opens the store and calls `createApp(store).listen(...)`. No version is read or printed.
- `test/app.test.js`: `test("health", ...)` asserts `{ ok: true }` and must change with the body. The `createApp()` call there uses the in-memory store.
- `.github/workflows/ci.yml` mentions `--health-cmd` for the PostgreSQL service container only; it does not call the app's `/health`.

### Changes

1. **`src/version.js`** (new). `readVersion(url = new URL("../package.json", import.meta.url))` reads the file with `readFileSync`, parses the JSON and returns `version`. It throws an `Error` if the file cannot be read or `version` is not a non-empty string. The URL parameter exists so a test can point it at a temporary file (spec US1 scenario 3). Source chosen from the code: see [research.md](research.md).
2. **`src/app.js`**: `import { readVersion } from "./version.js";` and `const version = readVersion();` at module level (read once, at load; an unreadable `package.json` stops the app at start, spec Assumptions). Line 20 becomes `send(res, 200, { status: "ok", version })`. Nothing else in the file changes. No authentication is added and the route stays before the store routes.
3. **`test/app.test.js`**: the `health` test now expects `{ status: "ok", version }` with `version` taken from `package.json` read in the test, not a literal.
4. **`README.md`**: the `/health` row and the breaking-change note (task T003).

### Tests

- `test/version.test.js` (new): `readVersion()` returns the `version` of the real `package.json`; `readVersion(url)` on a temporary `package.json` with `"version": "9.9.9"` returns `"9.9.9"` (so nothing is hard-coded); on a file with no `version`, or a missing file, it throws. **This is how spec US1 scenario 3 (a different `package.json` version) is covered**: `src/app.js` reads the version once at load (`const version = readVersion();`), so a test cannot change it for a running app without re-importing the module; the test therefore exercises `readVersion(url)` directly. The `app.test.js` health test compares with the real `package.json` version, so the route-to-`readVersion` wiring is covered there.
- `test/app.test.js`: body of `GET /health` equals `{ status: "ok", version: <package.json version> }` exactly (`deepEqual`, so `ok` is gone), status 200, `content-type` is `application/json`; `POST /health`, `HEAD /health` and `GET /health/` are still 404.
- Story 2 (T002): `GET /health` with no headers is 200; against `createApp(store)` where `store.list/get/add` all throw, `GET /health` is still 200 with the same body.

### If Q1 = B (keep `ok`)

Option B means the body is `{"ok":true,"status":"ok","version":"<app version>"}`. The change is additive, not breaking. Everything that changes relative to this plan (option A):

| Where | Option A (assumed) | Option B |
|---|---|---|
| spec.md FR-001 | body `{"status":"ok","version":...}` | body gains `"ok":true` |
| spec.md SC-001 | "exactly the two fields `status` and `version`" | "exactly the three fields `ok`, `status` and `version`" |
| spec.md US1 scenario 1 | body is `{"status":"ok","version":"<app version>"}` | body is `{"ok":true,"status":"ok","version":"<app version>"}` |
| spec.md Breaking changes | `ok` removed, breaking | no field removed; section shrinks to "new `status` and `version`, additive"; principle 5 check no longer needs the breaking call-out |
| spec.md Q1 | open | answered; remove the `[NEEDS CLARIFICATION]` from FR-001 |
| contracts/api.md | row body, "Was" paragraph (`ok` removed, breaking), example | row body and example gain `"ok": true`; "Was" paragraph says `ok` is kept, additive |
| Plan, Changes 2 | `send(res, 200, { status: "ok", version })` | `send(res, 200, { ok: true, status: "ok", version })` |
| Plan, Tests (`app.test.js`) | `deepEqual` `{ status: "ok", version }` ("so `ok` is gone") | `deepEqual` `{ ok: true, status: "ok", version }`; the existing `ok: true` assertion is kept in substance |
| Plan, Risks | breaking body change for clients reading `ok` | risk drops; replaced by "two fields say the same thing" |
| quickstart.md step 2 | expected body without `ok` | expected body with `ok` |
| tasks.md T001 | route change and `deepEqual` as in option A | route change and `deepEqual` include `ok: true`; **re-rate** (no longer a breaking change, see Assessment) |
| tasks.md T003 | README row without `ok`, plus a line saying `ok` is gone | README row keeps `ok`, adds `status` and `version`; no "gone" line |

Unchanged under B: `src/version.js` and `test/version.test.js` (T001), T002 (it compares with "the body of T001"), FR-002 to FR-005, the supersession of 001 FR-014, the `HEAD` and 404 cases.

### Risks

- Breaking body change for clients reading `ok` (option A only); none known in this repository, outside clients unknown (spec Breaking changes, Q1).
- `readVersion` runs when `src/app.js` is imported, so a broken `package.json` also fails every test file that imports the app. That is intended (fail early) and cannot occur in a checkout.

## Project Structure

### Documentation (this feature)

```text
specs/002-health-endpoint/
├── spec.md
├── plan.md
├── research.md
├── quickstart.md
├── contracts/api.md
├── checklists/requirements.md
└── tasks.md
```

No `data-model.md`: the feature has no entities (spec Key Entities: None).

### Source Code (repository root)

```text
src/
├── app.js            # /health body: status and version
└── version.js        # new: readVersion from package.json
test/
├── app.test.js       # health test updated, no-auth and no-store tests
└── version.test.js   # new
README.md             # /health row
```

**Structure Decision**: single project, flat `src/` as today.
