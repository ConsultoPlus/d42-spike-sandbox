# Research: Version endpoint

Nothing here is decided. REQ-1 is the only confirmed requirement, and these points are not settled by it. Each is for the approver, with options. The spec marks its assumptions as such.

## Open questions

### 1. REQ-1 and the living spec
- **Grounds**: `changes/CR-901-version-endpoint/confirmation.json:5` `"REQ-NEW-1": "REQ-1"`. `.specify/memory/requirements.md` and `requirements.json` do not exist (`.specify/memory/` holds `constitution.md` and `.constitution-template.json`; no git history for them either). Spec 001 numbers its requirements `FR-001` to `FR-014` (`specs/001-postgres-tags/spec.md:75-88`). No `REQ-` ID is used anywhere else in the repo.
- **Question**: There is nothing to collide with in this repository, but the living spec the workflow points to is missing. Is `REQ-1` correct, and where do the confirmed requirements get recorded as the living spec?
- **Options**: (a) keep `REQ-1` as confirmed, with the living spec to be started by this change; (b) the owner of the living spec confirms the file lives somewhere else and checks `REQ-1` there. The Spec Writer does not renumber.

### 2. Other fields in the body
- **Grounds**: `requirements.json:5` "a JSON body { name, version } taken from package.json". `package.json` also has `private`, `type`, `engines`, `scripts`, `dependencies` (`package.json:4-13`).
- **Question**: Is the body exactly `name` and `version`, or may it have more?
- **Options**: (a) exactly two fields (the spec's assumption; a test can use a deep equal); (b) these two plus others, to be named (needs a new requirement from the maker).

### 3. Content type
- **Grounds**: `requirements.json:5` "a JSON body". Every route sends `content-type: application/json` through one helper (`src/app.js:5-8`).
- **Question**: Must `content-type: application/json` be a requirement, with a test?
- **Options**: (a) yes, `application/json` as for every other route (the spec's assumption); (b) only the body must parse as JSON, the header is not tested.

### 4. `package.json` missing, unreadable, or without `name` or `version`
- **Grounds**: `requirements.json:5` "taken from package.json". It says nothing for the case where it cannot be. Today `package.json` is present (`package.json:2-3`: `d42-spike-sandbox`, `0.1.0`). Errors in a handler give `500 {"error":"internal error"}` (`src/app.js:29-31`). Start-up failures exit with code 1 (`src/server.js:6-12`).
- **Question**: What happens when the values cannot be read?
- **Options**: (a) the server fails to start (as for an unreachable database, 001 FR-004); (b) `GET /version` returns 500 `{"error":"internal error"}`; (c) a missing field is left out or null (a response shape the maker would have to confirm).

### 5. When the values are read
- **Grounds**: `requirements.json:6` "returns 200 with the name and version in package.json". Acceptance does not say whether a change of the file is seen without a restart.
- **Question**: Read once at start, or on every request?
- **Options**: (a) once at load (cheaper; a new version shows after a restart, which a deploy does anyway); (b) on each request (a file read per call).

### 6. Methods, query string and trailing slash on `/version`
- **Grounds**: Routes match on method and exact `pathname` (`src/app.js:19-20`); anything else is `404 {"error":"not found"}` (`src/app.js:28`). `HEAD`, `POST /version` and `/version/` therefore give 404 today. The confirmed text says only `GET /version`.
- **Question**: Is today's behaviour kept for these?
- **Options**: (a) keep it: only `GET /version` answers; a query string is ignored as for `/health`, other methods and `/version/` stay 404; (b) `HEAD /version` also answers 200 (needs its own requirement); (c) other methods answer 405 (a new status, and it differs from every other route).

### 7. README
- **Grounds**: `README.md:14-19` lists the routes in a table; `/version` is not there.
- **Question**: Is a README row part of this change?
- **Options**: (a) yes, one row for `GET /version`; (b) no, left to another change. The confirmed requirements do not mention documentation, so the spec does not require it.

## Findings, not questions

- **Health endpoint**: `GET /health` is a single line returning `{ ok: true }` with no auth and no store use (`src/app.js:20`), tested in `test/app.test.js:17-18`. The conversation's "like the health endpoint" (`changes/CR-901-version-endpoint/conversation.md:9`) matches that.
- **Authentication**: none exists in the code (no match for auth, token, bearer, api key or `Authorization` in `src/`, `test/`, `test-support/`, `README.md`, `package.json`). Spec 001 lists it as out of scope (`specs/001-postgres-tags/spec.md:124`). The second acceptance line, "The endpoint needs no authentication", is true by default and needs no code. If authentication is added later, whether `/version` stays exempt would be a decision for that change.
- **Related branch**: `origin/cr/CR-005-health-endpoint` (not on `main`) has `specs/002-health-endpoint/spec.md`, which also reads the version from `package.json`, for `/health`. Both touch `src/app.js`. No requirement here depends on it.
