# Implementation Plan: Health endpoint reports status and version

**Branch**: `cr/CR-005-health-endpoint` | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-health-endpoint/spec.md`

## Summary

Change the body of the existing `GET /health` from `{ "ok": true }` to `{"ok":true,"status":"ok","version":"<app version>"}`, where the version is the `version` in `package.json`, read once at start. The existing `ok` field is kept and `status` and `version` are added, so no field is removed (owner's answer to Q1, spec Clarifications, 2026-12-02). No authentication, no store or dependency check. Today the route is one line in `src/app.js`; nothing in `src/` reads a version.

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
- *Specs first* (principle 4: "Anything the request doesn't settle is a `[NEEDS CLARIFICATION]`, never a guess") - Q1 was the one open point and the owner answered it (kept `ok`; spec Clarifications, 2026-12-02). No marker remains. Pass.
- *The API is a contract* (principle 5: "Changing a response shape or status code is a breaking change, called out in the spec") - adding `status` and `version` changes the response shape, so it is a breaking change under principle 5, even though no field is removed (`ok` is kept). It is called out in the spec's "Breaking changes" section and in `contracts/api.md`. Pass.

Re-checked after design: no change.

## Design

### Code as it is now, and what changes

- `src/app.js` line 20: `if (req.method === "GET" && pathname === "/health") return send(res, 200, { ok: true });`. It sits before the store routes, uses `pathname` only (so a query string is ignored) and does not call `store`. Unknown methods and paths fall to `send(res, 404, { error: "not found" })`. All of this stays.
- `package.json`: `"version": "0.1.0"`, `"type": "module"`, `"start": "node src/server.js"`. It is the only version in the repository. `package-lock.json` also says `0.1.0` but is generated from `package.json`.
- `src/server.js`: opens the store and calls `createApp(store).listen(...)`. No version is read or printed.
- `test/app.test.js`: `test("health", ...)` asserts `{ ok: true }` and must change with the body. The `createApp()` call there uses the in-memory store.
- `.github/workflows/ci.yml` mentions `--health-cmd` for the PostgreSQL service container only; it does not call the app's `/health`.

### Changes

1. **`src/version.js`** (new). `readVersion(url = new URL("../package.json", import.meta.url))` reads the file with `readFileSync`, parses the JSON and returns `version`. It throws an `Error` if the file cannot be read or `version` is not a non-empty string. The URL parameter exists so a test can point it at a temporary file (spec US1 scenario 3). Source chosen from the code: see [research.md](research.md).
2. **`src/app.js`**: `import { readVersion } from "./version.js";` and `const version = readVersion();` at module level (read once, at load; an unreadable `package.json` stops the app at start, spec Assumptions). Line 20 becomes `send(res, 200, { ok: true, status: "ok", version })`. Nothing else in the file changes. No authentication is added and the route stays before the store routes.
3. **`test/app.test.js`**: the `health` test now expects `{ ok: true, status: "ok", version }` with `version` taken from `package.json` read in the test, not a literal.
4. **`README.md`**: the `/health` row: it keeps `ok` and adds `status` and `version` (task T003).

### Tests

- `test/version.test.js` (new): `readVersion()` returns the `version` of the real `package.json`; `readVersion(url)` on a temporary `package.json` with `"version": "9.9.9"` returns `"9.9.9"` (so nothing is hard-coded); on a file with no `version`, or a missing file, it throws. **This is how spec US1 scenario 3 (a different `package.json` version) is covered**: `src/app.js` reads the version once at load (`const version = readVersion();`), so a test cannot change it for a running app without re-importing the module; the test therefore exercises `readVersion(url)` directly. The `app.test.js` health test compares with the real `package.json` version, so the route-to-`readVersion` wiring is covered there.
- `test/app.test.js`: body of `GET /health` equals `{ ok: true, status: "ok", version: <package.json version> }` exactly (`deepEqual`; the existing `ok: true` assertion is kept in substance, with `status` and `version` added), status 200, `content-type` is `application/json`; `POST /health`, `HEAD /health` and `GET /health/` are still 404.
- Story 2 (T002): `GET /health` with no headers is 200; against `createApp(store)` where `store.list/get/add` all throw, `GET /health` is still 200 with the same body.

### Risks

- Two fields say the same thing (`ok: true` and `status: "ok"`). Kept on the owner's decision (spec Clarifications); a later change could drop `ok`, and that would break clients that read it.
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
