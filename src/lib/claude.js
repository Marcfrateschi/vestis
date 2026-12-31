export const CLAUDE_MODEL = "claude-sonnet-5-5";

export function claudeText(data) {
  const blocks = Array.isArray(data?.content) ? data.content : [];
  return blocks
    .filter((block) => block && (block.type === "text" || (!block.type && block.text)))
    .map((block) => block.text || "")
    .join("\n")
    .replace(/```json|```/g, "")
    .trim();
}

export function parseClaudeJson(data) {
  const text = claudeText(data);
  if (!text) {
    throw new Error(data?.error || "The stylist returned an empty response. Please try again.");
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("The stylist returned an unexpected response. Please try again.");
  }
}
