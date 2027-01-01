const DEFAULT_ORIGINS = [
  "https://vestis-self.vercel.app",
  "https://localhost",
  "capacitor://localhost",
  "ionic://localhost",
  "http://localhost",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];

function allowedOrigins() {
  const extra = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  return new Set([...DEFAULT_ORIGINS, ...extra]);
}

export function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (allowedOrigins().has(origin)) return true;
  try {
    const url = new URL(origin);
    return url.protocol === "https:" && /(^|\.)vercel\.app$/.test(url.hostname) && url.hostname.startsWith("vestis");
  } catch {
    return false;
  }
}

export function applyCors(req, res) {
  const origin = req.headers.origin || "";
  if (origin && !isAllowedOrigin(origin)) {
    res.status(403).json({ error: "Origin not allowed" });
    return true;
  }
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return true;
  }
  return false;
}

export function parseBody(req) {
  let body = req.body;
  if (typeof body === "string") {
    body = JSON.parse(body);
  }
  return body;
}
