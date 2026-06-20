import test from "node:test";
import assert from "node:assert/strict";
import { Module } from "node:module";

// Fake D1 binding backed by an in-memory settings store.
let storedSettings: Record<string, unknown> = { aiSeoSlackWebhookUrl: null };
let fetchCalls: Array<{ url: string; body: string }> = [];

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

test("simulate-failure rejects unauthenticated requests", async () => {
  resetState();
  const { POST } = await import("@/app/api/admin/automation/simulate-failure/route");
  const res = await POST(new Request("http://test/api", { method: "POST", body: "{}" }));
  assert.equal(res.status, 401);
});

test("simulate-failure returns 400 when no webhook is configured", async () => {
  resetState();
  const { POST } = await import("@/app/api/admin/automation/simulate-failure/route");
  const res = await POST(
    new Request("http://test/api", {
      method: "POST",
      headers: { "content-type": "application/json", ...adminHeader() },
      body: "{}"
    })
  );
  assert.equal(res.status, 400);
  const body = (await res.json()) as { success: boolean; error: string };
  assert.equal(body.success, false);
  assert.match(body.error, /尚未設定/);
});

test("simulate-failure returns 400 when stored URL is malformed (defense-in-depth)", async () => {
  resetState();
  storedSettings = { aiSeoSlackWebhookUrl: "https://evil.com/services/T0ABCDEF/B0GHIJKL/1234567890abcdef" };
  const { POST } = await import("@/app/api/admin/automation/simulate-failure/route");
  const res = await POST(
    new Request("http://test/api", {
      method: "POST",
      headers: { "content-type": "application/json", ...adminHeader() },
      body: "{}"
    })
  );
  assert.equal(res.status, 400);
  const body = (await res.json()) as { success: boolean; error: string };
  assert.equal(body.success, false);
  assert.match(body.error, /hooks\.slack\.com/);
});

test("simulate-failure uses stored webhook to POST a payload", async () => {
  resetState();
  const validUrl = "https://hooks.slack.com/services/T0ABCDEF/B0GHIJKL/1234567890abcdef";
  storedSettings = { aiSeoSlackWebhookUrl: validUrl };

  // Stub global fetch so the test does not hit the real Slack API.
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    fetchCalls.push({ url: String(url), body: String(init?.body ?? "") });
    return new Response("ok", { status: 200 });
  }) as typeof fetch;

  try {
    const { POST } = await import("@/app/api/admin/automation/simulate-failure/route");
    const res = await POST(
      new Request("http://test/api", {
        method: "POST",
        headers: { "content-type": "application/json", ...adminHeader() },
        body: "{}"
      })
    );
    assert.equal(res.status, 200);
    const body = (await res.json()) as { success: boolean; data: { delivered: boolean; reason?: string } };
    assert.equal(body.success, true);
    assert.equal(body.data.delivered, true);
    assert.equal(fetchCalls.length, 1);
    assert.equal(fetchCalls[0].url, validUrl);
    const payload = JSON.parse(fetchCalls[0].body) as {
      text: string;
      blocks: Array<{ type: string }>;
    };
    assert.match(payload.text, /CalculatorMap/);
    assert.match(payload.text, /failed/);
    assert.ok(payload.blocks.length >= 3);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
