import { test } from "node:test";
import assert from "node:assert/strict";

// In CI the PostgreSQL tests must run: without DATABASE_URL they would skip and CI would pass without them (T001).
test("CI sets DATABASE_URL", { skip: process.env.CI === "true" ? false : "not in CI" }, () => {
  assert.ok(process.env.DATABASE_URL, "DATABASE_URL is empty in CI");
});
