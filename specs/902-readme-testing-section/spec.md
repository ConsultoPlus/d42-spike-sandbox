# Feature Specification: README Testing section

**Feature Branch**: `cr/CR-902-readme-testing-section`
**Created**: 2026-12-07
**Status**: Draft
**Input**: User description: "CR-902: Add a Testing section to the README that says how to run the tests." Source: `changes/CR-902-readme-testing-section/` (request.md, conversation.md, requirements.md, requirements.json, confirmation.json). Confirmed requirement: REQ-2.

**What changes and why**: `README.md` gets a section headed "Testing" that tells a reader the command that runs the tests and what that command needs (for example a database). This is documentation only: no code, test, script or CI change. Today the README has no Testing section. It has one line, `npm test        # node:test`, inside the code block under "The app" (`README.md:8-11`), with nothing about prerequisites. The tests need no database to start, but the PostgreSQL tests are skipped when `DATABASE_URL` is not set (`test/postgres-store.test.js:7-11`), and the constitution says database code is tested against a real PostgreSQL (`.specify/memory/constitution.md:8`). A reader cannot tell that from the README.

**Against the living spec**: this change replaces and removes no existing requirement.

- `.specify/memory/requirements.md` and `requirements.json` do not exist in this repository (`.specify/memory/` holds only `constitution.md` and `.constitution-template.json`). There are no `REQ-` requirements to check against. The nearest equivalent is spec 001, whose requirements are numbered `FR-001` to `FR-014`.
- The only other `REQ-` ID in the repository is `REQ-1`, the version endpoint of CR-901 (`specs/901-version-endpoint/spec.md`). It concerns `GET /version` and has nothing in common with a README section, so REQ-2 neither replaces nor removes it.
- `REQ-2` is the ID confirmed in `confirmation.json` (`"REQ-NEW-1": "REQ-2"`). With no living spec file this could not be checked against one. See research.md, question 1.
- Spec 001 FR-014 ("existing behaviour not listed there MUST NOT change") is not touched: no behaviour changes.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Find out how to run the tests (Priority: P1)

A contributor, or an agent, opens the README, finds a Testing section, and learns the command that runs the tests and what it needs before it will run properly.

**Why this priority**: It is the whole request.

**Independent Test**: Open `README.md`, look for a Testing section, run the command it gives from a fresh checkout with the prerequisites it names, and check that the test suite runs.

**Acceptance Scenarios**:

1. **Given** the updated `README.md`, **When** a reader looks for it, **Then** there is a section headed Testing (REQ-2: "The README has a Testing section").
2. **Given** the Testing section, **When** a reader runs the command it gives (with what it says is needed), **Then** the test suite runs (REQ-2: "The command it gives runs the test suite").
3. **Given** the Testing section, **When** a reader looks for what the command needs, **Then** the section states it, for example a database (REQ-2: "what it needs (for example a database)").

### Edge Cases

The confirmed requirements do not settle these. They are open questions in `research.md`, not decisions of this spec:

- Whether "what it needs" must name `DATABASE_URL` and how to get a PostgreSQL, or may stay general.
- Whether the section must say what happens with no database (PostgreSQL tests skipped).
- Whether one command must cover every test, and what to do with the existing `npm test` line in "The app".
- Whether the Node version, `npm ci` / `npm install`, or the CI setup belong in the section.

## Requirements *(mandatory)*

### Functional Requirements

- **REQ-2** (new): The README MUST have a Testing section giving the command that runs the tests and what it needs (for example a database).
  - The README has a Testing section.
  - The command it gives runs the test suite.

### Breaking changes (constitution principle 5)

None. Only `README.md` changes, and no API, route, response, script or test changes.

### Key Entities

- **Testing section**: a heading and text in `README.md` holding the test command and what it needs.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: `README.md` has a section headed Testing.
- **SC-002**: The command in that section, run as written with what the section says is needed, runs the test suite.
- **SC-003**: No file other than `README.md` is changed by this CR's implementation (outside `specs/902-readme-testing-section/`), and every existing test passes unchanged.

## Assumptions

Assumptions are marked as such, not decided by the confirmed requirements. Each is also a question in `research.md`.

- **Assumption**: The current state is as follows, and the Testing section describes the state at the time of the change, not a changed one. `package.json` has `"test": "node --test --test-concurrency=1"` (`package.json:9`) and `engines.node` is `>=24` (`package.json:6`). CI (`.github/workflows/ci.yml`) runs `npm ci` then `npm test` against a `postgres:17` service, with `DATABASE_URL=postgres://app:app@localhost:5432/app`. Without `DATABASE_URL` the PostgreSQL tests are skipped (`test/postgres-store.test.js:7-11`). In CI, `test/ci-env.test.js` fails if `DATABASE_URL` is empty. The exact command and prerequisites to write are for the plan stage and are checked there.
- **Assumption**: The command is `npm test`, the one the repository already defines. REQ-2 does not name it. See research.md, question 3.
- Out of scope, since the request does not ask for them: changing the test script, tests or CI, adding a `docker-compose.yml` or other database tooling, and rewriting other README sections.
