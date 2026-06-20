import test from "node:test";
import assert from "node:assert/strict";
import { Module } from "node:module";

// Build a fake D1 binding that records the most recent upsert.
let currentSettings: Record<string, unknown> = { aiSeoSlackWebhookUrl: null };

const fakeDb = {
  prepare() {
    return {
      bind() { return this; },
      async first<T>() {
        return currentSettings as unknown as T;
      },
      async run() {
        return { success: true };
      }
    };
  }
};

const fakeEnv = { DB: fakeDb as unknown as D1Database };

// Patch the module loader so the route module sees our stubs for the
// Cloudflare env and the auth helper.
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
  currentSettings = { aiSeoSlackWebhookUrl: null };
}

test("slack-webhook rejects unauthenticated requests", async () => {
  resetState();
  const { POST } = await import("@/app/api/admin/automation/slack-webhook/route");
  const res = await POST(new Request("http://test/api", { method: "POST", body: "{}" }));
  assert.equal(res.status, 401);
});

test("slack-webhook rejects invalid URLs with 400 and Chinese error", async () => {
  resetState();
  const { POST } = await import("@/app/api/admin/automation/slack-webhook/route");
  const res = await POST(
    new Request("http://test/api", {
      method: "POST",
      headers: { "content-type": "application/json", ...adminHeader() },
      body: JSON.stringify({ slackWebhookUrl: "https://evil.com/services/T0ABCDEF/B0GHIJKL/1234567890abcdef" })
    })
  );
  assert.equal(res.status, 400);
  const body = (await res.json()) as { success: boolean; error: string };
  assert.equal(body.success, false);
  assert.match(body.error, /hooks\.slack\.com/);
});

test("slack-webhook saves a valid URL and returns updated settings", async () => {
  resetState();
  const { POST } = await import("@/app/api/admin/automation/slack-webhook/route");
  const validUrl = "https://hooks.slack.com/services/T0ABCDEF/B0GHIJKL/1234567890abcdef";
  const res = await POST(
    new Request("http://test/api", {
      method: "POST",
      headers: { "content-type": "application/json", ...adminHeader() },
      body: JSON.stringify({ slackWebhookUrl: validUrl })
    })
  );
  assert.equal(res.status, 200);
  const body = (await res.json()) as { success: boolean; data: { settings: { slackWebhookUrl: string } } };
  assert.equal(body.success, true);
  assert.equal(body.data.settings.slackWebhookUrl, validUrl);
});

test("slack-webhook rejects empty URL with Chinese error", async () => {
  resetState();
  const { POST } = await import("@/app/api/admin/automation/slack-webhook/route");
  const res = await POST(
    new Request("http://test/api", {
      method: "POST",
      headers: { "content-type": "application/json", ...adminHeader() },
      body: JSON.stringify({ slackWebhookUrl: "" })
    })
  );
  assert.equal(res.status, 400);
  const body = (await res.json()) as { success: boolean; error: string };
  assert.equal(body.success, false);
  assert.match(body.error, /尚未設定/);
});
