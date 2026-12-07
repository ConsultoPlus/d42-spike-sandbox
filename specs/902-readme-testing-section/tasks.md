# Tasks: README Testing section

**Input**: [spec.md](spec.md), [plan.md](plan.md)
**Rule**: one task = one PR (constitution principle 3). `npm test` passes before the PR (`npm ci` first). Documentation only: the PR changes `README.md` and nothing else (SC-003).

## Phase 1: User Story 1 - Find out how to run the tests (P1)

**Independent test**: on a fresh checkout, open `README.md`, find the Testing section, run the commands it gives, and check that the test suite runs.

- [ ] T001 [REQ-2] [US1] Add the Testing section to `README.md`: after the "Storage" paragraph (`README.md:21-23`) append a blank line and the section of plan Changes 1, headed `## Testing`. It gives `npm test` as the command (D1) and says what it needs: Node 24 or later, `npm ci` first (without it `npm test` fails on the missing `pg`), and `DATABASE_URL` to run the whole suite, with the example `postgres://app:app@localhost:5432/app` (D3, D4); that without `DATABASE_URL` `npm test` passes but the PostgreSQL tests are skipped and the run prints `DATABASE_URL is not set: PostgreSQL tests skipped`; that the PostgreSQL tests drop, empty and re-create the `notes` table, so the database must be a throwaway one; and one closing sentence on what CI runs (D10). Do not touch any existing README line, including `npm test        # node:test` in "The app" (D2) and the "no dependencies" line. Do not add a `docker run` recipe (D5) or a single-file command (D6). No test is added (D7). Check by hand, as in the plan's "Tests": the `## Testing` heading is present; `npm ci` then `npm test` with `DATABASE_URL` unset exits 0 and prints the skip line; with a PostgreSQL at the URL, `DATABASE_URL=... npm test` runs the PostgreSQL tests too; `git diff main -- README.md` shows added lines only and no other file changes; `npm test` passes unchanged

## Dependencies

None. One task.

## MVP

T001 (the section is the whole change).

## Requirement coverage

| Requirement | Tasks |
|---|---|
| REQ-2 (the README has a Testing section) | T001 |
| REQ-2 acceptance: the command it gives runs the test suite | T001 |
| REQ-2 (what the command needs, for example a database) | T001 |

Every confirmed requirement (REQ-2, the only one in `changes/CR-902-readme-testing-section/requirements.json`) is served by at least one task.

## Assessment

| Task | Size | Risk | Class | Why |
|---|---|---|---|---|
| T001 | S | low | simple | one Markdown section in one file; no code, test, script or CI change; no public contract touched. The only way to get it wrong is a statement that does not match the repository, and each one is checked against the code in plan "Code as it is now" |
