# Requirements Checklist: README Testing section

**Purpose**: check that plan.md and tasks.md cover REQ-2, follow the code and the constitution, settle the spec's open questions inside REQ-2, and leave nothing open
**Created**: 2026-12-07
**Feature**: [spec.md](../spec.md), [plan.md](../plan.md), [tasks.md](../tasks.md), [research.md](../research.md)

**Marker Semantics**: `[x]` means the item was checked against the named files and holds. It does not mean the work is built.

## Coverage of the confirmed requirement

- [x] CHK001 REQ-2 (the only requirement in `changes/CR-902-readme-testing-section/requirements.json`) is served by at least one task: T001 (tasks.md, "Requirement coverage")
- [x] CHK002 The acceptance line "The README has a Testing section" is covered: T001 adds `## Testing` (plan D9) and the by-hand check greps for the heading
- [x] CHK003 The acceptance line "The command it gives runs the test suite" is covered: the command is `npm test` (D1); the plan ran it with `DATABASE_URL` unset after `npm ci` (exit 0) and before `npm ci` (exit 1); the run with a database rests on `ci.yml` and the test code and is left to the reviewer and CI (plan "Code as it is now", "Tests")
- [x] CHK004 The requirement text "what it needs (for example a database)" is covered: Node 24 or later, `npm ci`, `DATABASE_URL` and the skipped PostgreSQL tests (D3, D4)
- [x] CHK005 Every task line names a `REQ-` ID (T001 starts with `[REQ-2]`)
- [x] CHK006 The spec's scenarios 1 to 3 of story 1 each have a check: heading (1), the commands run by hand (2), the needs stated (3); SC-001 to SC-003 are covered in plan "Tests" (heading grep, commands run, `git diff --name-only main` and `npm test` unchanged)

## Decisions the spec left to the plan

- [x] CHK007 Research Q1 (REQ-2 and the missing living spec): decided as D8, `REQ-2` kept as confirmed and not renumbered; nothing in the repository collides with it
- [x] CHK008 Research Q2 (how much of "what it needs"): decided (D3, D4, D5, D10), with `docker run` left out and the reason given
- [x] CHK009 Research Q3 (the command and the existing line): decided (D1, D2), `npm test`, existing line untouched
- [x] CHK010 Research Q4 (whole suite or skipped run): decided (D4), `npm test` with `DATABASE_URL` set for the whole suite, and what a run without it skips
- [x] CHK011 Research Q5 (a single file): decided (D6), no subset line
- [x] CHK012 Research Q6 (how the command is checked): decided (D7), by hand, no test file, because SC-003 allows no file other than `README.md`
- [x] CHK013 Each decision is recorded with its reason in research.md "Plan decisions", the original questions are kept, and no decision adds scope beyond REQ-2, so there is no question for the maker or approver and no blocker
- [x] CHK014 No decision adds, removes or changes a confirmed requirement; `spec.md` and everything under `changes/` are untouched

## Fit with the code and the constitution

- [x] CHK015 The plan quotes the code it relies on: `package.json:6, 9, 11-13`, `README.md:3, 9-12, 14-19, 21-23`, `test/postgres-store.test.js:3, 7-11, 18-19`, `test/store.test.js:6-8, 16-17, 20-32`, `test/ci-env.test.js:5-6`, `.github/workflows/ci.yml:11-33`, `.specify/memory/constitution.md:8`
- [x] CHK016 Every statement the README text makes is traced to a file or a run: Node `>=24` (`package.json:6`); `npm ci` first (run: exit 1, `ERR_MODULE_NOT_FOUND` for `pg`); skip line text (`test/postgres-store.test.js:9`, and the run output); drop/empty of `notes` (`test/postgres-store.test.js:18-19`); CI's URL and `postgres:17` (`ci.yml:12-26`); CI fails on an empty URL (`test/ci-env.test.js:5-6`, in CI)
- [x] CHK017 The plan is honest about what was not run: `npm test` with `DATABASE_URL` set was not run (no PostgreSQL or Docker in the sandbox), and the plan says so in "Code as it is now", "Tests" and "Risks"
- [x] CHK018 The planning runs changed nothing in the repository: `npm ci` was done in a scratch copy of `HEAD` outside the repository, and `node_modules/` is in `.gitignore` anyway
- [x] CHK019 No new dependency, script, test or CI change (principle 1, principle 2 unaffected): the only source change is `README.md`
- [x] CHK020 One change per PR (principle 3): one task, one file
- [x] CHK021 No breaking change (principle 5): no route, status or response changes; spec "Breaking changes" says none
- [x] CHK022 The spec's out-of-scope list is kept: no change to the test script, tests or CI, no `docker-compose.yml` or database tooling, no rewrite of another README section (the existing `npm test` line and the "no dependencies" line stay, D2 and plan "Risks")
- [x] CHK023 The README text is consistent with the rest of the file: it names `DATABASE_URL` as the Storage paragraph does (`README.md:21-23`), uses a `bash` code block as "The app" does (`README.md:9-12`), and adds lines only, after the last paragraph
- [x] CHK024 No file outside `specs/902-readme-testing-section/` is changed by planning; the only code-side change is in task T001

## Ordering and open items

- [x] CHK025 Task order is sound: there is one task and no dependency
- [x] CHK026 No `[NEEDS CLARIFICATION]` remains in plan.md or tasks.md, and no blocker against the spec: REQ-2 can be built as written

## Notes

- spec.md "Edge Cases" and research.md "Open questions" still list the settled points as open. They were not edited (the planner does not change spec.md, and research.md only has the "Plan decisions" section appended); the plan and research.md "Plan decisions" record the answers.
- Spec Kit's `/speckit-plan`, `/speckit-tasks` and `/speckit-checklist` were followed in form and in the house style of `specs/901-version-endpoint/`; no script was run that would create a feature folder or switch branches.
