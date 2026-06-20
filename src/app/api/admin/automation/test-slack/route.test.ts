import test from "node:test";
import assert from "node:assert/strict";
import { Module } from "node:module";

let storedSettings: Record<string, unknown> = { aiSeoSlackWebhookUrl: null };
let fetchCalls: Array<{ url: string }> = [];

const fakeDb = {
  prepare() {
    return {
      bind() { return this; },
      async first<T>() {
        return storedSettings as unknown as T;
      },
      async run() {
        return { success: true };
      }
    };
  }
};

const fakeEnv = { DB: fakeDb as unknown as D1Database };

const moduleAny = Module as unknown as { _load: (request: string, parent: unknown, isMain: boolean) => unknown };
const originalLoad = moduleAny._load;
moduleAny._load = function (request, parent, isMain) {
  if (request === "@/lib/cloudflare") {
    return { getCloudflareEnv: async () => fakeEnv };
  }
  if (request === "@/app/api/admin/_shared") {
    return {
      ensureAdminRequest: async (request: Request) => {
        if (request.headers.get("authorization")) {
          return { ok: true as const, response: null };
        }
        return {
          ok: false as const,
          response: new Response("Authentication required.", { status: 401 })
        };
      }
    };
  }
  return originalLoad.call(this, request, parent, isMain);
};

process.env.ADMIN_USERNAME = "admin";
process.env.ADMIN_PASSWORD = "test-pass";

function adminHeader() {
  const token = Buffer.from("admin:test-pass").toString("base64");
  return { authorization: `Basic ${token}` };
}

function resetState() {
  storedSettings = { aiSeoSlackWebhookUrl: null };
  fetchCalls = [];
}

const originalFetch = globalThis.fetch;
globalThis.fetch = (async (url: string | URL | Request) => {
  fetchCalls.push({ url: String(url) });
  return new Response("ok", { status: 200 });
}) as typeof fetch;

test.after(() => {
  globalThis.fetch = originalFetch;
});

test("test-slack rejects unauthenticated requests", async () => {
  resetState();
  const { POST } = await import("@/app/api/admin/automation/test-slack/route");
  const res = await POST(new Request("http://test/api", { method: "POST", body: "{}" }));
  assert.equal(res.status, 401);
});

test("test-slack rejects invalid URL in body with Chinese error", async () => {
  resetState();
  const { POST } = await import("@/app/api/admin/automation/test-slack/route");
  const res = await POST(
    new Request("http://test/api", {
      method: "POST",
      headers: { "content-type": "application/json", ...adminHeader() },
      body: JSON.stringify({ slackWebhookUrl: "https://attacker.com/x" })
    })
  );
  assert.equal(res.status, 400);
  const body = (await res.json()) as { success: boolean; error: string };
  assert.equal(body.success, false);
  assert.match(body.error, /hooks\.slack\.com/);
});

test("test-slack falls back to stored URL when body is empty", async () => {
  resetState();
  const stored = "https://hooks.slack.com/services/T0ABCDEF/B0GHIJKL/1234567890abcdef";
  storedSettings = { aiSeoSlackWebhookUrl: stored };
  const { POST } = await import("@/app/api/admin/automation/test-slack/route");
  const res = await POST(
    new Request("http://test/api", {
      method: "POST",
      headers: { "content-type": "application/json", ...adminHeader() },
      body: "{}"
    })
  );
  assert.equal(res.status, 200);
  const body = (await res.json()) as { success: boolean; data: { delivered: boolean } };
  assert.equal(body.success, true);
  assert.equal(body.data.delivered, true);
  assert.equal(fetchCalls.length, 1);
  assert.equal(fetchCalls[0].url, stored);
});

test("test-slack prefers body URL over stored URL", async () => {
  resetState();
  const stored = "https://hooks.slack.com/services/T0ABCDEF/B0GHIJKL/1234567890abcdef";
  const override = "https://hooks.slack.com/services/T0ZZZZZZ/B0YYYYYY/0987654321zyxwvu";
  storedSettings = { aiSeoSlackWebhookUrl: stored };
  const { POST } = await import("@/app/api/admin/automation/test-slack/route");
  const res = await POST(
    new Request("http://test/api", {
      method: "POST",
      headers: { "content-type": "application/json", ...adminHeader() },
      body: JSON.stringify({ slackWebhookUrl: override })
    })
  );
  assert.equal(res.status, 200);
  assert.equal(fetchCalls.length, 1);
  assert.equal(fetchCalls[0].url, override);
});
