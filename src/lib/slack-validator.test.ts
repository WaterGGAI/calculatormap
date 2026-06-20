import test from "node:test";
import assert from "node:assert/strict";
import { slackValidationError, validateSlackWebhookUrl } from "@/lib/slack-validator";

test("accepts canonical Slack webhook URLs", () => {
  const validUrl = "https://hooks.slack.com/services/T0ABCDEF/B0GHIJKL/1234567890abcdef";
  const result = validateSlackWebhookUrl(validUrl);
  assert.equal(result.valid, true);
});

test("rejects missing", () => {
  for (const value of ["", "   ", null, undefined, 42, {}]) {
    const r = validateSlackWebhookUrl(value);
    assert.equal(r.valid, false);
    if (!r.valid) assert.equal(r.reason, "missing");
  }
});

test("rejects wrong scheme", () => {
  const r = validateSlackWebhookUrl("http://hooks.slack.com/services/T0ABCDEF/B0GHIJKL/1234567890abcdef");
  assert.equal(r.valid, false);
  if (!r.valid) assert.equal(r.reason, "wrong_scheme");
});

test("rejects wrong host (SSRF protection)", () => {
  for (const url of [
    "https://example.com/services/T0ABCDEF/B0GHIJKL/1234567890abcdef",
    "https://attacker.hooks.slack.com.evil.com/services/T0ABCDEF/B0GHIJKL/1234567890abcdef",
    "https://hooks.slack.com.evil.com/services/T0ABCDEF/B0GHIJKL/1234567890abcdef",
    "https://team.slack.com/services/T0ABCDEF/B0GHIJKL/1234567890abcdef"
  ]) {
    const r = validateSlackWebhookUrl(url);
    assert.equal(r.valid, false, `should reject ${url}`);
    if (!r.valid) {
      assert.ok(["wrong_host", "wrong_shape"].includes(r.reason), `unexpected reason ${r.reason} for ${url}`);
    }
  }
});

test("rejects wrong shape", () => {
  for (const url of [
    "https://hooks.slack.com/services/",
    "https://hooks.slack.com/services/T0ABCDEF",
    "https://hooks.slack.com/services/T0ABCDEF/B0GHIJKL",
    "https://hooks.slack.com/services/t0abcdef/b0ghijkl/1234567890abcdef",  // lowercase T/B
    "https://hooks.slack.com/services/T0/B0/1234567890abcdef",  // too short
    "https://hooks.slack.com/foo/bar/baz"
  ]) {
    const r = validateSlackWebhookUrl(url);
    assert.equal(r.valid, false, `should reject ${url}`);
  }
});

test("rejects too-long URL", () => {
  const longUrl = "https://hooks.slack.com/services/T0ABCDEF/B0GHIJKL/" + "x".repeat(1000);
  const r = validateSlackWebhookUrl(longUrl);
  assert.equal(r.valid, false);
  if (!r.valid) assert.equal(r.reason, "too_long");
});

test("error messages are user-friendly Chinese", () => {
  assert.match(slackValidationError("missing"), /尚未設定/);
  assert.match(slackValidationError("wrong_scheme"), /https/);
  assert.match(slackValidationError("wrong_host"), /hooks\.slack\.com/);
  assert.match(slackValidationError("wrong_shape"), /TXXXX/);
  assert.match(slackValidationError("too_long"), /太長/);
});
