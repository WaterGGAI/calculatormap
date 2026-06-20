import { test } from "node:test";
import assert from "node:assert/strict";
import { __test__, notifyAutomationFailure, summarizeNotifyResult } from "./automation-notify";
import type { AutomationRunSummary } from "./ai-automation";

function makeRun(overrides: Partial<AutomationRunSummary> = {}): AutomationRunSummary {
  return {
    runId: 42,
    triggerSource: "manual",
    status: "failed",
    startedAt: "2026-04-12T00:00:00.000Z",
    finishedAt: "2026-04-12T00:00:01.000Z",
    selectedCount: 1,
    processedCount: 1,
    successCount: 0,
    failureCount: 1,
    appliedSlugs: [],
    failures: [{ slug: "loan-payment-calculator", error: "AI rejected" }],
    settings: {
      enabled: true,
      batchSize: 1,
      minDaysBetweenRefresh: 7,
      manualRunCooldownMs: 60_000,
      defaultTaskType: "full_refresh",
      defaultModelKey: "@cf/meta/llama-3.1-8b-instruct-fp8",
      tone: "professional",
      length: "medium",
      temperature: 0.2,
      lastRunAt: null,
      lastStatus: null,
      lastSummaryJson: null,
      slackWebhookUrl: null
    },
    ...overrides
  };
}

function mockFetch(responder: (url: string, init: RequestInit) => Promise<Response>) {
  return (async (url: string | URL | Request, init?: RequestInit) => {
    const target = typeof url === "string" ? url : url instanceof URL ? url.toString() : url.url;
    return responder(target, init ?? {});
  }) as typeof fetch;
}

test("rejects non-Slack URLs", () => {
  assert.equal(__test__.isValidSlackUrl(""), false);
  assert.equal(__test__.isValidSlackUrl("not-a-url"), false);
  assert.equal(__test__.isValidSlackUrl("http://hooks.slack.com/x"), false);
  assert.equal(__test__.isValidSlackUrl("https://example.com/"), false);
  assert.equal(__test__.isValidSlackUrl("https://hooks.slack.com/services/T0/B0/XXX"), true);
  assert.equal(__test__.isValidSlackUrl("https://team.slack.com/services/T0/B0/XXX"), true);
});

test("buildSlackPayload includes status and failures", () => {
  const payload = __test__.buildSlackPayload({
    run: makeRun(),
    brand: "CalculatorMap"
  });
  assert.equal(typeof payload.text, "string");
  assert.match(String(payload.text), /failed/);
  const blocks = payload.blocks as Array<{ type: string; text: { text: string } }>;
  const text = blocks.map((b) => b.text.text).join("\n");
  assert.match(text, /loan-payment-calculator/);
  assert.match(text, /AI rejected/);
});

test("summarizeFailures caps to N entries", () => {
  const text = __test__.summarizeFailures(
    Array.from({ length: 12 }, (_, i) => ({ slug: `slug-${i}`, error: `err-${i}` })),
    3
  );
  assert.match(text, /slug-0/);
  assert.match(text, /slug-2/);
  assert.doesNotMatch(text, /slug-3/);
  assert.match(text, /and 9 more/);
});

test("notifyAutomationFailure skips when webhook missing", async () => {
  const result = await notifyAutomationFailure({ webhookUrl: "", run: makeRun() });
  assert.equal(result.delivered, false);
  if (!result.delivered) {
    assert.equal(result.reason, "missing_or_invalid_webhook");
  }
});

test("notifyAutomationFailure skips when there are no failures", async () => {
  const result = await notifyAutomationFailure({
    webhookUrl: "https://hooks.slack.com/services/T0/B0/XXX",
    run: makeRun({ status: "completed", failureCount: 0, failures: [] })
  });
  assert.equal(result.delivered, false);
  if (!result.delivered) {
    assert.equal(result.reason, "no_failures");
  }
});

test("notifyAutomationFailure posts a Slack message on failure", async () => {
  const calls: Array<{ url: string; body: string }> = [];
  const fetchImpl = mockFetch(async (url, init) => {
    calls.push({ url, body: String(init.body) });
    return new Response("ok", { status: 200 });
  });
  const result = await notifyAutomationFailure(
    { webhookUrl: "https://hooks.slack.com/services/T0/B0/XXX", run: makeRun() },
    fetchImpl
  );
  assert.equal(result.delivered, true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://hooks.slack.com/services/T0/B0/XXX");
  const body = JSON.parse(calls[0].body);
  assert.match(body.text, /failed/);
});

test("notifyAutomationFailure returns http_error on non-2xx", async () => {
  const fetchImpl = mockFetch(async () => new Response("nope", { status: 403 }));
  const result = await notifyAutomationFailure(
    { webhookUrl: "https://hooks.slack.com/services/T0/B0/XXX", run: makeRun() },
    fetchImpl
  );
  assert.equal(result.delivered, false);
  if (!result.delivered) {
    assert.equal(result.reason, "http_error");
    assert.equal(result.status, 403);
  }
});

test("notifyAutomationFailure returns network_error on fetch throw", async () => {
  const fetchImpl = mockFetch(async () => {
    throw new Error("connect ECONNREFUSED");
  });
  const result = await notifyAutomationFailure(
    { webhookUrl: "https://hooks.slack.com/services/T0/B0/XXX", run: makeRun() },
    fetchImpl
  );
  assert.equal(result.delivered, false);
  if (!result.delivered) {
    assert.equal(result.reason, "network_error");
    assert.match(String(result.error), /ECONNREFUSED/);
  }
});

test("summarizeNotifyResult prints friendly labels", () => {
  assert.equal(summarizeNotifyResult({ delivered: true }), "slack:delivered");
  assert.equal(summarizeNotifyResult({ delivered: false, reason: "no_failures" }), "slack:skipped:no_failures");
  assert.equal(
    summarizeNotifyResult({ delivered: false, reason: "http_error", status: 500 }),
    "slack:skipped:http_error:500"
  );
  assert.equal(
    summarizeNotifyResult({ delivered: false, reason: "network_error", error: "reset" }),
    "slack:skipped:network_error:reset"
  );
});
