import { applyCors, parseBody } from "./_cors.js";
import { guardPaidRequest } from "./_auth.js";
import { normalizeClaudeRequest, normalizeClaudeResponse } from "./_claude.js";

// Proxies Anthropic requests so the API key never ships in the iOS or web client.
export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");
  if (applyCors(req, res)) return;

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!(await guardPaidRequest(req, res, "claude"))) return;

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Styling is temporarily unavailable. ANTHROPIC_API_KEY is not configured on the server." });
  }

  let body;
  try {
    body = parseBody(req);
  } catch (err) {
    return res.status(400).json({ error: "Invalid JSON body", detail: err.message });
  }
  if (!body || typeof body !== "object") {
    return res.status(400).json({ error: "Missing request body" });
  }

  const payload = normalizeClaudeRequest(body);

  try {
    const send = (body) => fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(body),
    });

    let upstream = await send(payload);
    let text = await upstream.text();
    if (!upstream.ok && upstream.status === 400 && /thinking/i.test(text)) {
      const retry = { ...payload };
      delete retry.thinking;
      upstream = await send(retry);
      text = await upstream.text();
    }
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return res.status(502).json({
        error: "Anthropic returned a non-JSON response",
        status: upstream.status,
      });
    }

    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: data?.error?.message || "The stylist could not complete that request.",
        status: upstream.status,
        detail: data,
      });
    }

    return res.status(200).json(normalizeClaudeResponse(data));
  } catch (err) {
    return res.status(502).json({
      error: "Could not reach the styling service. Please try again.",
      detail: err.message,
    });
  }
}
