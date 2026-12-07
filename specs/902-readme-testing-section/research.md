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

## Plan decisions

Added at the plan stage. The questions above are kept as they were. Each decision stays inside REQ-2 and adds no scope; none needs the maker or the approver, so there is no blocker. Numbers D1 to D10 are those of `plan.md` "Decisions", where the plan's own checks are listed.

### Question 1: REQ-2 and the living spec (D8)
- **Decision**: the plan uses `REQ-2` as confirmed (`changes/CR-902-readme-testing-section/confirmation.json:5`) and does not renumber. Where the living spec is recorded is not a plan matter.
- **Reason**: nothing in the repository collides with `REQ-2` (the only other `REQ-` ID is `REQ-1`, CR-901), nothing in the plan or tasks depends on where the living spec is, and the Spec 901 plan took the same position.

### Question 2: how much of "what it needs" the section states (D3, D4, D5, D10)
- **Decision**: option (b), with the database first, plus two facts about the database run: Node 24 or later; `npm ci` first; `DATABASE_URL`, optional, with CI's URL as the example; that a run without it passes with the PostgreSQL tests skipped; that the PostgreSQL tests drop, empty and re-create the `notes` table. One closing sentence says what CI runs. Option (c), a `docker run` recipe, is not included.
- **Reason**: all of these are facts read in the code and checked: `package.json:6`; `npm test` exits 1 with `ERR_MODULE_NOT_FOUND` for `pg` before `npm ci` and 0 after it with `DATABASE_URL` unset (both run in planning); `test/postgres-store.test.js:7-11` and `:18-19`; `ci.yml:11-33`. A reader following the section on a fresh checkout hits `npm ci` first, so leaving it out would make "what it needs" untrue. The wipe warning is a property of the DB need: a reader given a `DATABASE_URL` instruction should be told the tests destroy that table. The `docker run` recipe is left out because it could not be run in planning (no Docker or PostgreSQL in the sandbox) while SC-002 says the section works "as written", and because it leans toward database tooling, which the spec puts out of scope. It can be asked for by the maker as its own requirement.

### Question 3: the command, and the existing line (D1, D2)
- **Decision**: option (a). The command is `npm test`. The existing `npm test        # node:test` line in "The app" is left exactly as it is.
- **Reason**: `package.json:9` defines it, CI runs it (`ci.yml:33`) and the constitution names it (`constitution.md:8`). Shortening or removing the existing line (option b) edits another README section, which the spec lists as out of scope; and the two lines show the same command, so they cannot disagree on it. A different command (option c) has no basis in the repository.

### Question 4: whether one command must run every test (D4)
- **Decision**: option (a). The section gives `npm test` with `DATABASE_URL` set as the way to run the whole suite, and says what a run without it skips.
- **Reason**: `npm test` is one command in both cases (it runs every file under `test/`), and the difference is only whether the PostgreSQL suite is skipped (`test/postgres-store.test.js:7-11`). Option (b) alone would let a reader think a green run without a database covers everything, and the constitution says database code is tested against a real PostgreSQL. Option (c) alone would hide that the command works without one (checked: exit 0).

### Question 5: running a single test file (D6)
- **Decision**: option (a). One command only; no subset line.
- **Reason**: REQ-2 asks for "the command that runs the tests". A subset line is content beyond REQ-2 and the question itself says it would need the maker to ask for it. Not decided here, and not needed for REQ-2.

### Question 6: how "the command it gives runs the test suite" is checked (D7)
- **Decision**: option (a). A manual check by the reviewer, listed in `plan.md` "Tests" and in task T001. No test reads `README.md`.
- **Reason**: option (b) adds a test file, but SC-003 says no file other than `README.md` is changed (outside this spec folder). CI already runs `npm ci` and `npm test` against PostgreSQL on every pull request, which is the same pair of commands the section gives. The with-a-database run could not be done in planning (no PostgreSQL in the sandbox), so the plan says so and leaves it to the reviewer and CI.

### Other decisions
- **Heading form (D9)**: `## Testing`, a Markdown heading, last in the file. The README so far has one heading and bold lead-ins (`**The app:**`); a lead-in is a paragraph label and would leave "a section headed Testing" arguable. Placing it last touches no existing line.
- **Facts the plan found that the spec did not have**: `npm test` fails on a fresh checkout until `npm ci` has run (the `pg` import in `test/postgres-store.test.js:3` and `src/postgres-store.js:1`); the PostgreSQL tests drop the `notes` table (`test/postgres-store.test.js:18`). Both go in the section (D3, D4) as statements about the command, not as new requirements.
- **Not touched**: the README line "Node 24 with no dependencies" (`README.md:3`) is out of date next to `pg` in `package.json`, but it is another section's wording and out of scope here.
