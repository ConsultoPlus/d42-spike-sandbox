# Implementation Plan: README Testing section

**Branch**: `cr/CR-902-readme-testing-section` | **Date**: 2026-12-07 | **Spec**: [spec.md](spec.md)

## Summary

Add one section, `## Testing`, at the end of `README.md`, after the "Storage" paragraph. It gives the command that runs the tests, `npm test`, and what the command needs: Node 24 or later, `npm ci` run first, and, to run the whole suite, a PostgreSQL database reached through `DATABASE_URL`. It says that without `DATABASE_URL` the run still passes but the PostgreSQL tests are skipped, and that those tests wipe the `notes` table. Documentation only: no code, test, script or CI file changes, and no other README section is edited. The exact text is in "Design". Everything the spec leaves to the "how" is decided in "Decisions" (and, with the reasons, in research.md "Plan decisions"); none of it adds a requirement or changes a confirmed one.

## Technical Context

**Language/Version**: Markdown. The commands it documents run on Node 24 (`package.json:6`: `"engines": { "node": ">=24" }`; this checkout has `v24.23.0`)

**Primary Dependencies**: none. No tooling is added (spec "Assumptions", out of scope)

**Storage**: none for the change. The text documents `DATABASE_URL`, which the tests use (`test/postgres-store.test.js:7-11`)

**Testing**: no new test. The check is by hand (D7); `npm test` must still pass unchanged (SC-003)

**Target Platform**: GitHub README

**Project Type**: web-service (documentation change only)

**Performance Goals**: none

**Constraints**: only `README.md` changes outside `specs/902-readme-testing-section/` (SC-003); existing README sections stay as they are (spec "Assumptions", out of scope)

**Scale/Scope**: one heading, one code block, three bullets and one sentence, in one file

## Code as it is now

Each fact below was read in the files named, and the commands were run on this checkout (a scratch copy of `HEAD` was used for the runs that need `node_modules`, so that planning changes nothing outside `specs/902-readme-testing-section/`).

- `package.json:9` `"test": "node --test --test-concurrency=1"`. `package.json:6` `"engines": { "node": ">=24" }`. `package.json:11-13` one dependency, `pg`. `package.json` has only the scripts `start` and `test`. No `Makefile`, no `docker-compose.yml`.
- `README.md:9-12` the code block under "The app" has `npm test        # node:test` and `npm start       # http://localhost:3000`. `README.md:14-19` is the route table. `README.md:21-23` is the "Storage" paragraph and the last paragraph of the file. The README has one heading (`# d42-spike-sandbox`, line 1) and uses bold lead-ins (`**The app:**`, `**Storage:**`) for the rest; it has no `##` heading and no "Testing" text (grep for `Testing`: no match in `README.md`).
- `README.md:21-23` already says, for the app: "Set `DATABASE_URL` (for example `postgres://user:pass@host:5432/db`) to keep them in PostgreSQL instead". The new section names `DATABASE_URL` the same way and does not rewrite that paragraph.
- `test/postgres-store.test.js:7-11` `const url = process.env.DATABASE_URL; if (!url) { console.log("DATABASE_URL is not set: PostgreSQL tests skipped"); } const skip = url ? false : "DATABASE_URL is not set";` and `describe("PostgreSQL store", { skip }, ...)`.
- `test/postgres-store.test.js:18-19` `reset = () => sql("DROP TABLE IF EXISTS notes")` and `truncate = () => sql("TRUNCATE notes RESTART IDENTITY")`. The PostgreSQL tests therefore drop and empty the `notes` table of the database in `DATABASE_URL`.
- `test/store.test.js:6-8, 16-17` and `test/store.test.js:20-32` use `DATABASE_URL` only with a made-up unreachable URL (`postgres://app:s3cretpw@127.0.0.1:1/app`); they need no database.
- `test/ci-env.test.js:5-6` `test("CI sets DATABASE_URL", { skip: process.env.CI === "true" ? false : "not in CI" }, ...)` asserts `process.env.DATABASE_URL` is set when `CI` is `"true"`.
- `.github/workflows/ci.yml:11-26` a `postgres:17` service (`POSTGRES_USER: app`, `POSTGRES_PASSWORD: app`, `POSTGRES_DB: app`, port 5432) and `DATABASE_URL: postgres://app:app@localhost:5432/app`; `ci.yml:28-33` `actions/checkout@v4`, `setup-node@v4` with `node-version: 24`, `npm ci`, `npm test`.
- `.specify/memory/constitution.md:8` "`npm test` passes before a PR is opened. Database code is tested against a real PostgreSQL (`DATABASE_URL`)."
- **Run, no `node_modules` (this checkout)**: `npm test` with `DATABASE_URL` and `CI` unset exits **1**: `Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'pg' imported from .../test/postgres-store.test.js`, and `test/store.test.js` fails the same way. So `npm test` does not work on a fresh checkout until `npm ci` has run. This is why the section lists `npm ci` as a need (D3), not only the database.
- **Run, after `npm ci`, `DATABASE_URL` and `CI` unset** (scratch copy of `HEAD`): `npm test` exits **0**: the summary says `tests 35, pass 34, fail 0, skipped 1`; the output has `DATABASE_URL is not set: PostgreSQL tests skipped`, and marks two items skipped: the `PostgreSQL store` suite ("DATABASE_URL is not set") and the `CI sets DATABASE_URL` test ("not in CI"). The summary's count of 1 is the test, not the suite, so the section does not quote a number. So the command works without `DATABASE_URL`, as the spec says, but the PostgreSQL tests do not run.
- **Not run**: `npm test` with `DATABASE_URL` set. This sandbox has no PostgreSQL and no Docker. What the section says about that run rests on `ci.yml` and the test code quoted above, which is what CI runs on every pull request. T001's reviewer check covers it (D7).
- `.factory/workflow.yml` and the Spec Kit files are not touched.

## Constitution Check

Quoting `.specify/memory/constitution.md`:

- *Small and dependency-light* - Markdown only, nothing added to the repo. Pass.
- *Tested* - no behaviour changes, so no new test is required; `npm test` still passes unchanged (SC-003). The section's own accuracy is checked by hand (D7). The principle that "database code is tested against a real PostgreSQL" is what the section tells a reader how to do. Pass.
- *One change per PR* - one task, one PR (tasks.md). Pass.
- *Specs first* - the spec has no `[NEEDS CLARIFICATION]`; its research.md questions are settled below as design inside REQ-2, none of them by adding scope (see "Decisions", D2 and D5 to D7 in particular). Pass.
- *The API is a contract* - no route, status or response changes (spec "Breaking changes": none). Pass.

Re-checked after design: no change.

## Decisions

These settle the spec's Edge Cases and research.md questions 2 to 6 as design. Question 1 is not a plan matter (D8). Reasons in full are in research.md "Plan decisions". A reviewer who wants a different answer changes this plan, not the confirmed requirement.

| # | Point | Decision | Why |
|---|---|---|---|
| D1 | The command (research Q3) | `npm test`, the script `package.json:9` already defines and CI runs (`ci.yml:33`) | REQ-2 asks for "the command that runs the tests"; there is one, and it is the one the constitution names (`constitution.md:8`) |
| D2 | The existing `npm test        # node:test` line in "The app" (research Q3) | Left exactly as it is. The new section is the full account; the old line is the same command, so the two cannot disagree on the command | Editing "The app" is rewriting another README section, which the spec lists as out of scope. Shortening or removing the line (option b) is therefore not decided here |
| D3 | What the section says is needed (research Q2) | Three things, each verified in "Code as it is now": Node 24 or later; `npm ci` first (without it `npm test` exits 1); a PostgreSQL database through `DATABASE_URL`, optional. This is option (b) of Q2 with the database as the first-class need, and it adds a warning (D4) | REQ-2's own example is a database; Node and `npm ci` are what a reader hits first on a fresh checkout (the run above). All three are facts of the repository as it is |
| D4 | The database need, in detail (research Q2, Q4) | Say: set `DATABASE_URL` to run the whole suite, with CI's own URL as the example (`postgres://app:app@localhost:5432/app`); without it `npm test` still passes but the PostgreSQL tests are skipped, with the log line `DATABASE_URL is not set: PostgreSQL tests skipped`; the PostgreSQL tests drop, empty and re-create the `notes` table, so the database must be a throwaway one. This is option (a) of Q4 | "What it needs (for example a database)" is not true to a reader if the section hides that a run with no database skips tests, or that a run with one wipes a table (`test/postgres-store.test.js:18-19`). Each statement is a property of the command the section documents, so none adds scope beyond REQ-2 |
| D5 | A recipe for starting a local PostgreSQL, such as `docker run` (research Q2 option c) | Not included. The section names what CI uses (`postgres:17`, user, password and database `app`) in words and gives the URL, and nothing more | A `docker run` line would be a second thing to keep right, and could not be run here (no Docker), while SC-002 says the section must work "as written". It also moves toward database tooling, which the spec puts out of scope. Not a blocker: REQ-2 is met without it |
| D6 | Running one file or one test (research Q5) | Not included. One command only (option a) | REQ-2 asks for one command. A subset line is new content beyond REQ-2 and the research marks it as needing the maker |
| D7 | How "the command it gives runs the test suite" is checked (research Q6) | By hand, in T001: the reviewer runs the commands in the section on a fresh checkout (`npm ci`, `npm test`) and, if a database is at hand, with `DATABASE_URL`. No test reads the README | A test that reads `README.md` is a new file, and SC-003 says no file other than `README.md` changes. The Spec 901 plan has the same arrangement for its README row (no test reads it). CI already runs `npm ci` and `npm test` against PostgreSQL on the PR, which is the same pair of commands |
| D8 | REQ-2 and the missing living spec (research Q1) | The plan uses `REQ-2` as confirmed (`changes/CR-902-readme-testing-section/confirmation.json:5`) and does not renumber. Where the living spec is recorded is not a plan matter and nothing in the plan depends on it | Same position as the Spec 901 plan. Nothing in the repository collides with `REQ-2` (only `REQ-1`, CR-901) |
| D9 | Heading form | A Markdown heading, `## Testing`, placed last, after the "Storage" paragraph. The body is a code block, a short list and one sentence, not a table | The spec asks for "a section headed Testing" and a heading is what a reader and a check (`^## Testing$`) can find. The existing bold lead-ins (`**The app:**`) are paragraph labels, not headings, so they would leave scenario 1 arguable. Last place: it touches no existing line, so the diff is additions only |
| D10 | CI (spec Edge Cases) | One closing sentence: CI runs `npm ci` then `npm test` against a `postgres:17` service with `DATABASE_URL` set, and fails if it is empty. Nothing about the workflow file's internals | It tells a reader why "my run passed" and "CI passed" can differ (skipped tests), from `ci.yml` and `test/ci-env.test.js:5-6`. One sentence, no new requirement |

## Design

### Changes

1. **`README.md`**: append, after the "Storage" paragraph (`README.md:21-23`), one blank line and this section. No other line of the file changes.

   ````markdown
   ## Testing

   ```bash
   npm ci                                                        # once, and when dependencies change
   npm test                                                      # no database: the PostgreSQL tests are skipped
   DATABASE_URL=postgres://app:app@localhost:5432/app npm test   # the whole suite, with a database
   ```

   The tests need:

   - **Node 24 or later** (`engines.node` in `package.json`).
   - **Installed dependencies.** Run `npm ci` first; without it `npm test` fails because `pg` is missing.
   - **A PostgreSQL database, to run the whole suite.** Set `DATABASE_URL` to it (the example above is the one CI uses). Without `DATABASE_URL`, `npm test` still passes, but the PostgreSQL tests are skipped and the run prints `DATABASE_URL is not set: PostgreSQL tests skipped`. The PostgreSQL tests drop, empty and re-create the `notes` table, so use a throwaway database, not one whose notes you want to keep.

   CI runs `npm ci` and then `npm test` against a `postgres:17` service with `DATABASE_URL` set, and fails if it is empty.
   ````

   The implementer may fix wording but not meaning: the heading `## Testing`; `npm test` as the command; Node 24 or later; `npm ci` first; `DATABASE_URL` and what a run without it skips; the wipe warning. The existing `npm test        # node:test` line at `README.md:10` is not touched (D2).

### Tests

No test file is added or changed (D7, SC-003). The check for T001, by hand, on a fresh checkout:

- `grep -n '^## Testing$' README.md` finds the heading (REQ-2, "The README has a Testing section").
- `npm ci`, then `env -u DATABASE_URL npm test` exits 0 and prints the skip line (matches the section's second line and the third bullet). This was run in planning: exit 0, 34 pass, the `PostgreSQL store` suite marked skipped.
- Before `npm ci`, `npm test` fails (matches "Installed dependencies"). This was run in planning: exit 1, `ERR_MODULE_NOT_FOUND` for `pg`.
- With a PostgreSQL at the URL, `DATABASE_URL=... npm test` runs the PostgreSQL tests too (REQ-2, "The command it gives runs the test suite", for the whole suite). Not run in planning (no PostgreSQL here); it is what CI does on the PR.
- `git diff --name-only main` lists `README.md` and files under `specs/902-readme-testing-section/` only, and `git diff main -- README.md` shows added lines only (SC-003).
- `npm test` passes unchanged (SC-003).

### Risks

- The statement about a run with a database is not executed in this sandbox. It follows `ci.yml` and the test code, and CI runs it on the PR; the reviewer check in "Tests" covers it where a database is at hand.
- The example `DATABASE_URL` in the section duplicates the one in `ci.yml:26`. If CI's URL changes, the README example stays valid as an example, since it only has to match a database the reader starts; the section does not say it is a copy of CI's.
- Two places show `npm test` (D2). The command cannot disagree between them, but if the script is renamed both must change. Not decided here (D2).
- `README.md:3` says "Node 24 with no dependencies" while `package.json` has `pg`. It is another section's wording (001 T008 owns it, as the Spec 901 plan says) and is not touched.

## Project Structure

### Documentation (this feature)

```text
specs/902-readme-testing-section/
├── spec.md
├── research.md
├── plan.md
├── tasks.md
└── checklists/
    └── requirements.md
```

### Source Code (repository root)

```text
README.md   # a new "## Testing" section at the end; nothing else changes
```

**Structure Decision**: one file changes. No `data-model.md`, `contracts/` or `quickstart.md`: there is no data and no contract, and the section is its own quickstart.

## Requirement coverage

| Requirement | Served by |
|---|---|
| REQ-2: the README has a Testing section | T001 (heading `## Testing`, D9) |
| REQ-2: the command it gives runs the test suite | T001 (`npm test`, D1; with `DATABASE_URL` for the whole suite, D4; checked by hand, D7) |
| REQ-2: states what it needs (for example a database) | T001 (Node, `npm ci`, `DATABASE_URL` and the skipped tests, D3, D4; CI sentence, D10) |
