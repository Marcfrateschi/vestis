import test from "node:test";
import assert from "node:assert/strict";
import handler from "../api/claude.js";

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

test("proxy overrides the uploaded build model and returns text as content[0]", async () => {
  const previousKey = process.env.ANTHROPIC_API_KEY;
  const previousModel = process.env.ANTHROPIC_MODEL;
  process.env.ANTHROPIC_API_KEY = "test-key";
  delete process.env.ANTHROPIC_MODEL;

  const originalFetch = globalThis.fetch;
  let sent;
  globalThis.fetch = async (_url, init) => {
    sent = JSON.parse(init.body);
    return {
      ok: true,
      status: 200,
      async text() {
        return JSON.stringify({
          content: [
            { type: "thinking", thinking: "hidden" },
            { type: "text", text: "{\"name\":\"Navy Blazer\"}" },
          ],
        });
      },
    };
  };

  try {
    const res = mockRes();
    await handler({
      method: "POST",
      headers: {},
      body: {
        model: "claude-sonnet-4-5",
        max_tokens: 1000,
        messages: [{ role: "user", content: "Analyze this garment" }],
      },
    }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(sent.model, "claude-sonnet-5-5");
    assert.equal(sent.thinking.type, "disabled");
    assert.equal(res.body.content[0].type, "text");
    assert.equal(res.body.content[0].text, "{\"name\":\"Navy Blazer\"}");
  } finally {
    globalThis.fetch = originalFetch;
    if (previousKey === undefined) delete process.env.ANTHROPIC_API_KEY;
    else process.env.ANTHROPIC_API_KEY = previousKey;
    if (previousModel === undefined) delete process.env.ANTHROPIC_MODEL;
    else process.env.ANTHROPIC_MODEL = previousModel;
  }
});
