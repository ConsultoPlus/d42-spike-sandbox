# Research: where the app version comes from

## Decision

Read `version` from `package.json` with `node:fs` `readFileSync` once at load, in `src/version.js`.

## What the code does today

- `package.json` has `"version": "0.1.0"`. It is the only version of the app in the repository (`package-lock.json` repeats it, generated).
- `src/` has no version constant and nothing reads `package.json`. A search for `version` in `src/`, `test/` and `test-support/` finds nothing.
- `package.json` `"start": "node src/server.js"`; `README.md` says `npm start`. The server can also be started as `node src/server.js`.
- `package.json` is `"private": true` and `"type": "module"`, on Node 24.

## Alternatives considered

| Option | Verdict |
|---|---|
| `process.env.npm_package_version` | Rejected. Set only when started through an npm script; `node src/server.js` and any container `CMD` that runs node directly would report no version. |
| `import pkg from "../package.json" with { type: "json" }` | Workable on Node 24. Rejected for now because a test cannot point it at a different file, so "nothing is hard-coded" (spec US1 scenario 3) could not be tested. |
| A `VERSION` constant in `src/` | Rejected. A second copy of the version that can drift from `package.json`. |
| An environment variable such as `APP_VERSION` | Rejected. Not asked for, adds configuration, and has no default. |
| Read `package.json` on every request | Rejected. File I/O per probe, and the version cannot change while the process runs. |

## Open

Nothing. Q1 in the spec (keep or remove the `ok` field) was not a research question; the owner answered it: kept (spec, Clarifications, 2026-12-02).
