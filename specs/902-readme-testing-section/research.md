# Research: README Testing section

Nothing here is decided. REQ-2 is the only confirmed requirement, and these points are not settled by it. Each is for the approver, with options. The spec marks its assumptions as such.

## Open questions

### 1. REQ-2 and the living spec
- **Grounds**: `changes/CR-902-readme-testing-section/confirmation.json:6` `"REQ-NEW-1": "REQ-2"`. `.specify/memory/requirements.md` and `requirements.json` do not exist (`.specify/memory/` holds `constitution.md` and `.constitution-template.json`). The only other `REQ-` ID in the repository is `REQ-1` (CR-901).
- **Question**: There is nothing to collide with in this repository, but the living spec the workflow points to is missing. Is `REQ-2` correct, and where are the confirmed requirements recorded as the living spec?
- **Options**: (a) keep `REQ-2` as confirmed; (b) the owner of the living spec confirms the file lives somewhere else and checks `REQ-2` there. The Spec Writer does not renumber.

### 2. How much of "what it needs" the section must state
- **Grounds**: REQ-2 says "what it needs (for example a database)". The tests need Node 24 or later (`package.json:6`), installed dependencies (`pg`), and optionally `DATABASE_URL`; without it the PostgreSQL tests are skipped with a log line (`test/postgres-store.test.js:7-11`). CI sets `postgres://app:app@localhost:5432/app` on a `postgres:17` service.
- **Question**: What must the section list?
- **Options**: (a) the database only, as the example: `DATABASE_URL`, and that PostgreSQL tests are skipped without it; (b) (a) plus Node version and `npm ci`; (c) (b) plus a ready-to-copy way to start a local PostgreSQL (for example the `docker run` equivalent of the CI service; this adds no tooling to the repo, only text).

### 3. The command, and the existing `npm test` line
- **Grounds**: REQ-2 says "the command that runs the tests" without naming it. `package.json:9` defines `npm test`. `README.md:8-11` already shows `npm test        # node:test` in the "The app" code block. The CI runs `npm test`.
- **Question**: Is the command `npm test`, and what happens to the existing line?
- **Options**: (a) `npm test` in the new section; the existing line stays as it is; (b) `npm test` in the new section and the line in "The app" is removed or shortened to avoid two places to keep right; (c) a different command (would need the maker to say which).

### 4. Whether one command must run every test
- **Grounds**: `npm test` runs `node --test --test-concurrency=1`, which runs every file under `test/`. With no `DATABASE_URL`, the PostgreSQL tests are reported as skipped, not as failures, and the run passes.
- **Question**: Does "runs the test suite" mean the whole suite including PostgreSQL tests, or is a run with them skipped enough?
- **Options**: (a) the section gives `npm test` with `DATABASE_URL` set, as the way to run the whole suite, and says what a run without it skips; (b) the section gives `npm test` and says `DATABASE_URL` is optional; (c) the section only describes the run with a database, since the constitution says database code is tested against a real PostgreSQL (`.specify/memory/constitution.md:8`).

### 5. Running a single test file
- **Grounds**: REQ-2 asks for "the command that runs the tests". Nothing is said about running one file or one test.
- **Question**: Should the section also say how to run a subset?
- **Options**: (a) no, one command only (the spec's reading); (b) add one line, such as `node --test test/app.test.js` (needs the maker to ask for it, since it adds content beyond REQ-2).

### 6. Checking "the command it gives runs the test suite"
- **Grounds**: The second acceptance line can be checked by hand, or by a test that reads `README.md`. The repository has no test of README text today. Spec 901 plan has a README row for the version endpoint, but no test reads it.
- **Question**: Is a manual check by the reviewer enough?
- **Options**: (a) manual: the reviewer runs the command in the section; (b) add a test that the README has a Testing heading and names the `npm test` script (adds a test file, so this is a new piece of work and not docs only).

## Findings, not questions

- **Docs only**: the chat confirmed it (`changes/CR-902-readme-testing-section/conversation.md:9`). The spec requires only a `README.md` change.
- **CI**: `ci.yml` already runs the tests against PostgreSQL 17 with `DATABASE_URL` set and `npm ci` first. `test/ci-env.test.js` makes CI fail if `DATABASE_URL` is empty, so the PostgreSQL tests cannot be skipped there by mistake.
- **No other test tooling**: there is no `Makefile` and no `docker-compose.yml` in the repository, and `package.json` has only the `start` and `test` scripts.
