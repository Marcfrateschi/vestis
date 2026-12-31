export const DEFAULT_ANTHROPIC_MODEL = "claude-sonnet-5-5";
export const MIN_MAX_TOKENS = 4096;
export const PACKING_MAX_TOKENS = 8192;

export function serverModel() {
  const fromEnv = (process.env.ANTHROPIC_MODEL || "").trim();
  return fromEnv || DEFAULT_ANTHROPIC_MODEL;
}

export function normalizeClaudeRequest(body) {
  const next = { ...(body || {}) };
  next.model = serverModel();
  const requested = Number(next.max_tokens) || 0;
  const packing = JSON.stringify(next.messages || "").includes("packing plan");
  next.max_tokens = Math.max(requested, packing ? PACKING_MAX_TOKENS : MIN_MAX_TOKENS);
  // Keep JSON replies as plain text blocks for older clients that read content[0].
  next.thinking = { type: "disabled" };
  return next;
}

export function textBlocks(content) {
  return (Array.isArray(content) ? content : []).filter(
    (block) => block && (block.type === "text" || (!block.type && typeof block.text === "string"))
  );
}

export function normalizeClaudeResponse(data) {
  if (!data || typeof data !== "object") return data;
  const texts = textBlocks(data.content);
  return {
    ...data,
    content: texts.length > 0 ? texts : data.content,
  };
}
