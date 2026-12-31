import test from "node:test";
import assert from "node:assert/strict";
import { claudeText, parseClaudeJson, CLAUDE_MODEL } from "../src/lib/claude.js";
import {
  DEFAULT_ANTHROPIC_MODEL,
  normalizeClaudeRequest,
  normalizeClaudeResponse,
  serverModel,
} from "../api/_claude.js";

test("client model constant is the current Sonnet id", () => {
  assert.equal(CLAUDE_MODEL, "claude-sonnet-5-5");
});

test("server ignores the client model and defaults to claude-sonnet-5-5", () => {
  const previous = process.env.ANTHROPIC_MODEL;
  delete process.env.ANTHROPIC_MODEL;
  const payload = normalizeClaudeRequest({
    model: "claude-sonnet-4-5",
    max_tokens: 1000,
    messages: [{ role: "user", content: "hello" }],
  });
  assert.equal(serverModel(), DEFAULT_ANTHROPIC_MODEL);
  assert.equal(payload.model, "claude-sonnet-5-5");
  assert.equal(payload.thinking.type, "disabled");
  assert.equal(payload.max_tokens, 4096);
  if (previous === undefined) delete process.env.ANTHROPIC_MODEL;
  else process.env.ANTHROPIC_MODEL = previous;
});

test("server uses ANTHROPIC_MODEL when set", () => {
  const previous = process.env.ANTHROPIC_MODEL;
  process.env.ANTHROPIC_MODEL = "claude-sonnet-5-5";
  assert.equal(normalizeClaudeRequest({ model: "claude-sonnet-4-5" }).model, "claude-sonnet-5-5");
  if (previous === undefined) delete process.env.ANTHROPIC_MODEL;
  else process.env.ANTHROPIC_MODEL = previous;
});

test("packing requests get a higher max_tokens floor", () => {
  const payload = normalizeClaudeRequest({
    model: "claude-sonnet-4-5",
    max_tokens: 3000,
    messages: [{ role: "user", content: "Build a smart packing plan for this trip." }],
  });
  assert.equal(payload.max_tokens, 8192);
});

test("server strips thinking blocks so content[0] is text", () => {
  const normalized = normalizeClaudeResponse({
    content: [
      { type: "thinking", thinking: "internal" },
      { type: "text", text: "{\"ok\":true}" },
    ],
  });
  assert.equal(normalized.content[0].type, "text");
  assert.equal(normalized.content[0].text, "{\"ok\":true}");
});

test("client joins every text block and ignores thinking", () => {
  const data = {
    content: [
      { type: "thinking", thinking: "plan" },
      { type: "text", text: "{\"outfit_name\":" },
      { type: "text", text: "\"Navy After Hours\"}" },
    ],
  };
  assert.equal(claudeText(data), "{\"outfit_name\":\n\"Navy After Hours\"}");
  assert.deepEqual(parseClaudeJson({
    content: [
      { type: "thinking", thinking: "plan" },
      { type: "text", text: "```json\n{\"ok\":true}\n```" },
    ],
  }), { ok: true });
});
