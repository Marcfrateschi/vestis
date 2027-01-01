import { applyCors } from "./_cors.js";
import { bearerToken, verifySupabaseUser } from "./_auth.js";

async function supabaseAdmin(path, { method = "GET", body, token, service = false } = {}) {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = service
    ? process.env.SUPABASE_SERVICE_ROLE_KEY
    : process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) {
    const err = new Error("Account deletion is not configured on the server.");
    err.status = 500;
    throw err;
  }
  const response = await fetch(`${url}${path}`, {
    method,
    headers: {
      apikey: key,
      Authorization: `Bearer ${service ? key : token}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }
  if (!response.ok) {
    const err = new Error(data?.msg || data?.error_description || data?.message || "Supabase request failed");
    err.status = response.status;
    throw err;
  }
  return data;
}

async function listAll(bucket, prefix) {
  const names = [];
  let offset = 0;
  while (true) {
    const listed = await supabaseAdmin(`/storage/v1/object/list/${bucket}`, {
      method: "POST",
      service: true,
      body: { prefix, limit: 1000, offset },
    });
    const batch = listed || [];
    for (const item of batch) {
      if (!item?.name) continue;
      const path = prefix ? `${prefix}/${item.name}` : item.name;
      if (item.id === null && item.metadata == null) {
        names.push(...await listAll(bucket, path));
      } else {
        names.push(path);
      }
    }
    if (batch.length < 1000) break;
    offset += batch.length;
  }
  return names;
}

async function deleteStoragePrefix(bucket, userId) {
  const names = await listAll(bucket, userId);
  for (let i = 0; i < names.length; i += 100) {
    const chunk = names.slice(i, i + 100);
    await supabaseAdmin(`/storage/v1/object/${bucket}`, {
      method: "DELETE",
      service: true,
      body: { prefixes: chunk },
    });
  }
}

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");
  if (applyCors(req, res)) return;
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = bearerToken(req);
  if (!token) {
    return res.status(401).json({ error: "Sign in again before deleting your account." });
  }

  try {
    const user = await verifySupabaseUser(token);
    const userId = user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Could not verify your session." });
    }
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return res.status(500).json({ error: "Account deletion needs SUPABASE_SERVICE_ROLE_KEY on the server." });
    }

    try { await deleteStoragePrefix("wardrobe-photos", userId); } catch {}
    try { await deleteStoragePrefix("outfit-selfies", userId); } catch {}

    const tables = [
      "wardrobe_items",
      "outfit_logs",
      "trips",
      "tryon_history",
      "google_tokens",
      "feedback",
      "ai_usage_daily",
      "profiles",
    ];
    for (const table of tables) {
      const column = table === "profiles" ? "id" : "user_id";
      try {
        await supabaseAdmin(`/rest/v1/${table}?${column}=eq.${userId}`, {
          method: "DELETE",
          service: true,
        });
      } catch (err) {
        if (table !== "ai_usage_daily") throw err;
      }
    }

    await supabaseAdmin(`/auth/v1/admin/users/${userId}`, {
      method: "DELETE",
      service: true,
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(err.status || 500).json({
      error: err.message || "Could not delete the account. Please try again.",
    });
  }
}
