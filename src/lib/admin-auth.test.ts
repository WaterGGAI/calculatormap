import assert from "node:assert/strict";
import test from "node:test";
import { decodeBasicAuthHeader, requireAdminAuth, timingSafeEqualStrings } from "./admin-auth";

function encodeBasicAuth(username: string, password: string) {
  return `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`;
}

const ORIGINAL_USERNAME = process.env.ADMIN_USERNAME;
const ORIGINAL_PASSWORD = process.env.ADMIN_PASSWORD;

function resetEnv() {
  if (ORIGINAL_USERNAME === undefined) delete process.env.ADMIN_USERNAME;
  else process.env.ADMIN_USERNAME = ORIGINAL_USERNAME;

  if (ORIGINAL_PASSWORD === undefined) delete process.env.ADMIN_PASSWORD;
  else process.env.ADMIN_PASSWORD = ORIGINAL_PASSWORD;
}

test("decodeBasicAuthHeader returns null when header missing", () => {
  assert.equal(decodeBasicAuthHeader(undefined), null);
  assert.equal(decodeBasicAuthHeader(null), null);
  assert.equal(decodeBasicAuthHeader("Bearer abc"), null);
});

test("decodeBasicAuthHeader parses well-formed credentials", () => {
  const result = decodeBasicAuthHeader(encodeBasicAuth("alice", "secret"));
  assert.deepEqual(result, { username: "alice", password: "secret" });
});

test("decodeBasicAuthHeader rejects empty credentials or no colon", () => {
  assert.equal(decodeBasicAuthHeader("Basic "), null);
  assert.equal(decodeBasicAuthHeader("Basic "), null);
});

test("requireAdminAuth returns false when env is missing", async () => {
  delete process.env.ADMIN_USERNAME;
  delete process.env.ADMIN_PASSWORD;

  assert.equal(await requireAdminAuth(encodeBasicAuth("a", "b")), false);
  assert.equal(await requireAdminAuth(undefined), false);

  resetEnv();
});

test("requireAdminAuth accepts correct credentials", async () => {
  process.env.ADMIN_USERNAME = "admin";
  process.env.ADMIN_PASSWORD = "letmein";

  assert.equal(await requireAdminAuth(encodeBasicAuth("admin", "letmein")), true);
  assert.equal(await requireAdminAuth(encodeBasicAuth("admin", "wrong")), false);
  assert.equal(await requireAdminAuth(encodeBasicAuth("hacker", "letmein")), false);
  assert.equal(await requireAdminAuth(undefined), false);

  resetEnv();
});

test("timingSafeEqualStrings handles length mismatches safely", async () => {
  process.env.ADMIN_USERNAME = "admin";
  process.env.ADMIN_PASSWORD = "letmein";

  // Longer than the expected pair -> still false
  assert.equal(await timingSafeEqualStrings(encodeBasicAuth("admin-user", "letmein")), false);
  // Shorter than the expected pair -> still false
  assert.equal(await timingSafeEqualStrings(encodeBasicAuth("adm", "letmein")), false);

  resetEnv();
});
