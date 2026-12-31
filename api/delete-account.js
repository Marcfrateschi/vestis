import { applyCors } from "./_cors.js";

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

async function deleteStoragePrefix(bucket, userId) {
  const listed = await supabaseAdmin(`/storage/v1/object/list/${bucket}`, {
    method: "POST",
    service: true,
    body: { prefix: userId, limit: 1000 },
  });
  const names = (listed || []).map((item) => `${userId}/${item.name}`).filter(Boolean);
  if (names.length === 0) return;
  await supabaseAdmin(`/storage/v1/object/${bucket}`, {
    method: "DELETE",
    service: true,
    body: { prefixes: names },
  });
}

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");
  if (applyCors(req, res)) return;
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) {
    return res.status(401).json({ error: "Sign in again before deleting your account." });
  }

  try {
    const user = await supabaseAdmin("/auth/v1/user", { token });
    const userId = user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Could not verify your session." });
    }

    const tables = [
      "wardrobe_items",
      "outfit_logs",
      "trips",
      "tryon_history",
      "google_tokens",
      "feedback",
      "profiles",
    ];
    for (const table of tables) {
      const column = table === "profiles" ? "id" : "user_id";
      await supabaseAdmin(`/rest/v1/${table}?${column}=eq.${userId}`, {
        method: "DELETE",
        service: true,
      });
    }

    try { await deleteStoragePrefix("wardrobe-photos", userId); } catch {}
    try { await deleteStoragePrefix("outfit-selfies", userId); } catch {}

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
