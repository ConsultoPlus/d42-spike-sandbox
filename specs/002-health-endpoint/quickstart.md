# Quickstart: validating the health endpoint

Prerequisites: Node 24. No database is needed (step 4 is optional). The expected body keeps the existing `ok` field next to the new `status` and `version`.

1. Start the API: `npm start` (without `DATABASE_URL`, in-memory store).
2. `curl -i http://localhost:3000/health` with no credentials. Expect `200`, `content-type: application/json`, and the body `{"ok":true,"status":"ok","version":"0.1.0"}` where the version matches `package.json`.
3. `curl -i -X POST http://localhost:3000/health` and `curl -i http://localhost:3000/health/`. Expect `404 {"error":"not found"}` (unchanged). `curl -I http://localhost:3000/health` (a `HEAD` request) also gets 404: `HEAD` is not supported, as before.
4. (Optional, needs PostgreSQL; skip if none is available. The endpoint does not use the store, so steps 1-3 and 5 are enough.) With `DATABASE_URL` set to a reachable PostgreSQL, repeat step 2. Expect the same answer.
5. `npm test`. Expect all tests to pass, including `test/version.test.js` and the `/health` tests in `test/app.test.js`.

Contract: [contracts/api.md](contracts/api.md).
