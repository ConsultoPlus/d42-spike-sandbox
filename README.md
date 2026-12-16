# d42-spike-sandbox

A small sample app that ConsultoPlus's AI Code Factory agents work on in tests. It's public, and contains nothing
real. Changes arrive as pull requests from the agents' GitHub App, and the `main` ruleset requires the `ci` and
`factory/gate` checks.

**The app:** a notes HTTP API on Node 24 with no dependencies.

```bash
npm test        # node:test
npm start       # http://localhost:3000
```

| Method | Path | Does |
|---|---|---|
| GET | `/health` | `{ "ok": true }` |
| GET | `/notes` | all notes |
| POST | `/notes` | add `{ "title": "…", "body": "…" }`; 400 when the title is missing |
| GET | `/notes/:id` | one note, or 404 |

**Storage:** notes are kept in memory by default. Set `DATABASE_URL` (for example `postgres://user:pass@host:5432/db`)
to keep them in PostgreSQL instead; the table is created on start. If the database is unreachable the server exits
with an error and does not fall back to memory.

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
