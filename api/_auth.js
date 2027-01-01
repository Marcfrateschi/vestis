export function requireAuthEnabled() {
  return String(process.env.REQUIRE_AUTH || "").toLowerCase() === "true";
}

export function bearerToken(req) {
  const auth = req.headers?.authorization || req.headers?.Authorization || "";
  return auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
}

export function dailyLimit(kind) {
  if (kind === "tryon") return Number(process.env.TRYON_DAILY_LIMIT || 10);
  if (kind === "claude") return Number(process.env.CLAUDE_DAILY_LIMIT || 50);
  return null;
}

function supabaseConfig() {
  return {
    url: process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL,
    anon: process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY,
    service: process.env.SUPABASE_SERVICE_ROLE_KEY,
  };
}

export async function verifySupabaseUser(token) {
  const { url, anon } = supabaseConfig();
  if (!url || !anon) {
    const err = new Error("Sign-in checks are not configured on the server.");
    err.status = 500;
    throw err;
  }
  const response = await fetch(`${url}/auth/v1/user`, {
    headers: {
      apikey: anon,
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data?.id) {
    const err = new Error("Sign in again to use this feature.");
    err.status = 401;
    throw err;
  }
  return data;
}

export async function consumeDailyQuota(userId, kind) {
  const limit = dailyLimit(kind);
  if (!limit) return { allowed: true, used: 0, daily_limit: null };
  const { url, service } = supabaseConfig();
  if (!url || !service) {
    if (!requireAuthEnabled()) return { allowed: true, skipped: true };
    const err = new Error("Daily limits are not configured on the server.");
    err.status = 503;
    throw err;
  }

  const response = await fetch(`${url}/rest/v1/rpc/consume_ai_quota`, {
    method: "POST",
    headers: {
      apikey: service,
      Authorization: `Bearer ${service}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      p_user_id: userId,
      p_kind: kind,
      p_limit: limit,
    }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (!requireAuthEnabled()) return { allowed: true, skipped: true };
    const err = new Error("Could not check today's usage limit. Please try again.");
    err.status = 503;
    throw err;
  }
  const row = Array.isArray(data) ? data[0] : data;
  return {
    allowed: Boolean(row?.allowed),
    used: Number(row?.used || 0),
    daily_limit: Number(row?.daily_limit || limit),
  };
}

export async function guardPaidRequest(req, res, kind) {
  const token = bearerToken(req);
  const strict = requireAuthEnabled();

  if (!token) {
    if (strict) {
      res.status(401).json({ error: "Sign in to use this feature." });
      return null;
    }
    return { user: null, legacy: true };
  }

  let user;
  try {
    user = await verifySupabaseUser(token);
  } catch (err) {
    res.status(err.status || 401).json({ error: err.message || "Sign in again to use this feature." });
    return null;
  }

  if (kind === "claude" || kind === "tryon") {
    try {
      const quota = await consumeDailyQuota(user.id, kind);
      if (!quota.allowed) {
        const label = kind === "tryon" ? "try-on" : "styling";
        res.status(429).json({
          error: `You've reached today's ${label} limit (${quota.daily_limit}). Try again tomorrow.`,
          limit: quota.daily_limit,
          used: quota.used,
        });
        return null;
      }
    } catch (err) {
      res.status(err.status || 503).json({ error: err.message });
      return null;
    }
  }

  return { user, legacy: false };
}
