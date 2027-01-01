import { apiUrl, DEMO_MODE } from "./config.js";
import { demoApi } from "./demo.js";
import { supabase } from "./supabase.js";

async function sessionHeaders(extra) {
  try {
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(extra || {}),
    };
  } catch {
    return { "Content-Type": "application/json", ...(extra || {}) };
  }
}

function friendlyNetworkError(err) {
  if (!navigator.onLine) {
    return "You're offline. Check your connection and try again.";
  }
  const message = err?.message || "";
  if (/failed to fetch|networkerror|load failed|network request failed/i.test(message)) {
    return "Couldn't reach The Lewk servers. Check your connection and try again.";
  }
  return message || "Something went wrong. Please try again.";
}

export async function apiFetch(path, { method = "POST", body, headers } = {}) {
  if (DEMO_MODE) {
    return demoApi(path, body);
  }

  let response;
  try {
    response = await fetch(apiUrl(path), {
      method,
      headers: await sessionHeaders(headers),
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (err) {
    const error = new Error(friendlyNetworkError(err));
    error.cause = err;
    throw error;
  }

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text.slice(0, 300) };
    }
  }

  if (!response.ok) {
    const detail =
      data?.error ||
      data?.detail?.error?.message ||
      data?.detail?.message ||
      (typeof data?.detail === "string" ? data.detail : null);
    const error = new Error(detail || `Request failed (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export { parseClaudeJson, claudeText } from "./claude.js";

export async function askClaude(payload) {
  const data = await apiFetch("/api/claude", { body: payload });
  return { data, parsed: parseClaudeJson(data) };
}

// Drop-in replacement for fetch("/api/...") that uses the production API base URL
// and turns network failures into readable errors.
export async function apiResponse(path, init = {}) {
  let body;
  if (init.body) {
    body = typeof init.body === "string" ? JSON.parse(init.body) : init.body;
  }
  try {
    const data = await apiFetch(path, { method: init.method || "POST", body, headers: init.headers });
    return {
      ok: true,
      status: 200,
      json: async () => data,
    };
  } catch (err) {
    return {
      ok: false,
      status: err.status || 500,
      json: async () => ({ error: err.message, ...(err.data || {}) }),
    };
  }
}
