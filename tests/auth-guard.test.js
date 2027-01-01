import test from "node:test";
import assert from "node:assert/strict";
import { applyCors, isAllowedOrigin } from "../api/_cors.js";
import { guardPaidRequest, requireAuthEnabled } from "../api/_auth.js";
import claude from "../api/claude.js";

function mockRes() {
  return {
    statusCode: 200,
    body: null,
    headers: {},
    setHeader(key, value) { this.headers[key] = value; },
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; },
    end() { return this; },
  };
}

test("CORS allows the live site and Capacitor, and rejects unknown origins", () => {
  assert.equal(isAllowedOrigin("https://vestis-self.vercel.app"), true);
  assert.equal(isAllowedOrigin("https://localhost"), true);
  assert.equal(isAllowedOrigin("https://evil.example"), false);
  const res = mockRes();
  const blocked = applyCors({ method: "POST", headers: { origin: "https://evil.example" } }, res);
  assert.equal(blocked, true);
  assert.equal(res.statusCode, 403);
});

test("REQUIRE_AUTH defaults off so 1.0 clients can still call Claude", async () => {
  const previous = process.env.REQUIRE_AUTH;
  delete process.env.REQUIRE_AUTH;
  assert.equal(requireAuthEnabled(), false);
  const res = mockRes();
  const gate = await guardPaidRequest({ headers: {} }, res, "claude");
  assert.equal(gate.legacy, true);
  if (previous === undefined) delete process.env.REQUIRE_AUTH;
  else process.env.REQUIRE_AUTH = previous;
});

test("REQUIRE_AUTH rejects Claude calls with no session", async () => {
  const previous = process.env.REQUIRE_AUTH;
  process.env.REQUIRE_AUTH = "true";
  const res = mockRes();
  await claude({ method: "POST", headers: {}, body: { messages: [] } }, res);
  assert.equal(res.statusCode, 401);
  assert.match(res.body.error, /Sign in/);
  if (previous === undefined) delete process.env.REQUIRE_AUTH;
  else process.env.REQUIRE_AUTH = previous;
});

test("a verified user who hits the daily limit gets a clear 429", async () => {
  const previousAuth = process.env.REQUIRE_AUTH;
  const previousUrl = process.env.SUPABASE_URL;
  const previousAnon = process.env.SUPABASE_ANON_KEY;
  const previousService = process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.REQUIRE_AUTH = "true";
  process.env.SUPABASE_URL = "https://example.supabase.co";
  process.env.SUPABASE_ANON_KEY = "anon";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service";

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (String(url).includes("/auth/v1/user")) {
      return { ok: true, json: async () => ({ id: "user-1" }) };
    }
    if (String(url).includes("/rpc/consume_ai_quota")) {
      return { ok: true, json: async () => ([{ allowed: false, used: 50, daily_limit: 50 }]) };
    }
    throw new Error("unexpected fetch " + url);
  };

  try {
    const res = mockRes();
    const gate = await guardPaidRequest({ headers: { authorization: "Bearer good-token" } }, res, "claude");
    assert.equal(gate, null);
    assert.equal(res.statusCode, 429);
    assert.match(res.body.error, /today's styling limit/);
  } finally {
    globalThis.fetch = originalFetch;
    if (previousAuth === undefined) delete process.env.REQUIRE_AUTH;
    else process.env.REQUIRE_AUTH = previousAuth;
    if (previousUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = previousUrl;
    if (previousAnon === undefined) delete process.env.SUPABASE_ANON_KEY;
    else process.env.SUPABASE_ANON_KEY = previousAnon;
    if (previousService === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = previousService;
  }
});
