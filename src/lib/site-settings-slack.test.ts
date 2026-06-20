import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultSeoAutomationSettings } from "@/lib/site-settings";

test("default settings include slackWebhookUrl field", () => {
  assert.ok("slackWebhookUrl" in defaultSeoAutomationSettings, "default settings should expose slackWebhookUrl");
  assert.equal(defaultSeoAutomationSettings.slackWebhookUrl, null);
});

test("default settings expose all expected fields for the admin console", () => {
  const fields = [
    "enabled",
    "batchSize",
    "minDaysBetweenRefresh",
    "manualRunCooldownMs",
    "defaultTaskType",
    "defaultModelKey",
    "tone",
    "length",
    "temperature",
    "lastRunAt",
    "lastStatus",
    "lastSummaryJson",
    "slackWebhookUrl"
  ];
  for (const field of fields) {
    assert.ok(field in defaultSeoAutomationSettings, `expected default to expose ${field}`);
  }
});
