const STORAGE_KEY = "vestis_demo_state_v1";

function swatch(color, label) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640"><rect width="640" height="640" fill="${color}"/><text x="50%" y="52%" text-anchor="middle" font-family="Georgia, serif" font-size="42" fill="#f5f0e6">${label}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const STARTER = [
  { name: "White Oxford Shirt", category: "Tops", color: "White", style: "Classic", season: "All Seasons", details: "Crisp cotton, button-down collar", pairs_with: "Trousers, jeans, blazers", image_url: swatch("#d9d3c5", "Oxford") },
  { name: "Navy Blazer", category: "Outerwear", color: "Navy", style: "Smart Casual", season: "All Seasons", details: "Tailored, two-button", pairs_with: "Chinos, jeans, dress trousers", image_url: swatch("#1e2a44", "Blazer") },
  { name: "Charcoal Trousers", category: "Bottoms", color: "Charcoal", style: "Formal", season: "All Seasons", details: "Wool blend, flat front", pairs_with: "Dress shirts, blazers", image_url: swatch("#3a3a3a", "Trousers") },
  { name: "Dark Wash Jeans", category: "Bottoms", color: "Indigo", style: "Casual", season: "All Seasons", details: "Slim straight, raw denim", pairs_with: "T-shirts, oxfords, sweaters", image_url: swatch("#2b3a55", "Jeans") },
  { name: "Black Crew Tee", category: "Tops", color: "Black", style: "Casual", season: "All Seasons", details: "Pima cotton, slim fit", pairs_with: "Jeans, chinos, blazers", image_url: swatch("#1a1a1a", "Tee") },
  { name: "White Sneakers", category: "Shoes", color: "White", style: "Casual", season: "All Seasons", details: "Minimalist leather", pairs_with: "Jeans, chinos, casual outfits", image_url: swatch("#cfc8ba", "Sneakers") },
];

function uid() {
  return crypto.randomUUID ? crypto.randomUUID() : `id_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    session: null,
    profiles: [],
    wardrobe_items: [],
    trips: [],
    feedback: [],
    outfit_logs: [],
    tryon_history: [],
    google_tokens: [],
  };
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function ensureWardrobe(state) {
  if (!state.wardrobe_items) state.wardrobe_items = [];
  if (state.wardrobe_items.length === 0 && state.session) {
    state.wardrobe_items = STARTER.map((item) => ({
      ...item,
      id: uid(),
      user_id: state.session.user.id,
      is_starter: true,
      wear_count: 0,
      created_at: new Date().toISOString(),
    }));
  }
}

function claudeResponse(text) {
  return { content: [{ type: "text", text }] };
}

function matchPrompt(body) {
  const content = body?.messages?.[0]?.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content.map((part) => part.text || "").join("\n");
  }
  return "";
}

export async function demoApi(path, body) {
  await new Promise((r) => setTimeout(r, 250));
  if (path === "/api/weather") {
    const today = new Date();
    const days = Array.from({ length: 5 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      return {
        date: d.toISOString().slice(0, 10),
        temp_low: 58 + i,
        temp_high: 72 + i,
        rain_mm: i === 2 ? 2.4 : 0,
        conditions: i === 2 ? "Rain" : "Clear",
        avg_humidity: 55,
      };
    });
    return { location: body?.city || "San Francisco, CA", lat: body?.lat || 37.77, lon: body?.lon || -122.42, days };
  }

  if (path === "/api/fashn") {
    return {
      status: "completed",
      output: [body?.inputs?.model_image || body?.model_image || ""],
    };
  }

  if (path === "/api/delete-account") {
    localStorage.removeItem(STORAGE_KEY);
    return { ok: true };
  }

  if (path !== "/api/claude") {
    throw new Error("This action needs The Lewk backend. Demo mode only stubs AI and weather.");
  }

  const prompt = matchPrompt(body);
  if (prompt.includes("Wardrobe DNA") || prompt.includes("wardrobe analyst")) {
    return claudeResponse(JSON.stringify({
      headline: "Quiet classics with a navy backbone",
      style_breakdown: [
        { style: "Classic", percent: 40, evidence: "Oxfords, blazers, tailored trousers" },
        { style: "Casual", percent: 35, evidence: "Tees, denim, sneakers" },
        { style: "Smart Casual", percent: 25, evidence: "Blazer with jeans" },
      ],
      palette: [
        { color: "Navy", percent: 30, role: "primary anchor" },
        { color: "White", percent: 25, role: "fresh contrast" },
        { color: "Charcoal", percent: 20, role: "grounding neutral" },
      ],
      formality: { tailored_percent: 30, smart_casual_percent: 40, casual_percent: 25, athletic_percent: 5, summary: "Leans polished, with easy weekend pieces." },
      gaps: [{ gap: "A versatile knit", suggestion: "A grey merino crew would bridge office and weekend." }],
      signature_pieces: ["Navy Blazer", "White Oxford Shirt", "Dark Wash Jeans"],
      rare_combinations: "The charcoal trousers with white sneakers is more modern than it looks.",
      personality_summary: "You dress with restraint. The wardrobe is small, coherent, and ready for most rooms you walk into.",
    }));
  }
  if (prompt.includes("personal stylist. Build an outfit") || prompt.includes("Build an outfit from this wardrobe")) {
    return claudeResponse(JSON.stringify({
      outfit_name: "Navy After Hours",
      pieces: [
        { name: "White Oxford Shirt", role: "top" },
        { name: "Dark Wash Jeans", role: "bottom" },
        { name: "Navy Blazer", role: "outerwear" },
        { name: "White Sneakers", role: "shoes" },
      ],
      reasoning: "The oxford and blazer keep it sharp, while denim and sneakers keep the night from feeling stiff.",
      stylist_note: "Leave the blazer unbuttoned and skip a tie.",
    }));
  }
  if (prompt.includes("inspiration photo") || prompt.includes("Get the Look") || prompt.includes("recreate the outfit")) {
    return claudeResponse(JSON.stringify({
      look_name: "Soft tailoring",
      vibe_description: "Relaxed polish: a jacket, clean denim, and quiet colors.",
      outfit_breakdown: [
        { garment_in_photo: "Navy jacket", role: "outerwear", wardrobe_match: "Navy Blazer", match_quality: "perfect", match_reason: "Same color and structure", shopping_suggestion: "" },
        { garment_in_photo: "White shirt", role: "top", wardrobe_match: "White Oxford Shirt", match_quality: "close", match_reason: "Same family, slightly more formal", shopping_suggestion: "" },
      ],
      recreation_outfit: ["Navy Blazer", "White Oxford Shirt", "Dark Wash Jeans", "White Sneakers"],
      shopping_gaps: [],
      styling_notes: "Keep the palette tight and let texture do the work.",
    }));
  }
  if (prompt.includes("packing plan")) {
    return claudeResponse(JSON.stringify({
      summary: "Pack a tight navy-and-white capsule that covers dinners and walking days.",
      days: [
        { day: 1, date: new Date().toISOString().slice(0, 10), weather: "Mild, clear", activities: "Travel day", outfit: ["Black Crew Tee", "Dark Wash Jeans", "White Sneakers"], note: "Comfort first.", is_special: false },
        { day: 2, date: new Date().toISOString().slice(0, 10), weather: "Mild, clear", activities: "Sightseeing", outfit: ["White Oxford Shirt", "Dark Wash Jeans", "Navy Blazer"], note: "Looks considered without trying.", is_special: false },
      ],
      essentials: ["Navy Blazer", "White Oxford Shirt", "Dark Wash Jeans", "White Sneakers"],
      skip_list: ["Black Evening Suit"],
      special_callouts: [],
    }));
  }
  if (prompt.includes("identify which items from the user's wardrobe")) {
    const ids = [...prompt.matchAll(/\[id:([^\]]+)\]/g)].map((m) => m[1]);
    return claudeResponse(JSON.stringify({
      detected_items: ids.slice(0, 2).map((id, i) => ({
        wardrobe_id: id,
        wardrobe_name: "Wardrobe item",
        confidence: 90 - i * 5,
        reason: "Color and silhouette match",
      })),
      unmatched_items: [],
      outfit_summary: "A simple everyday look",
    }));
  }
  if (prompt.includes("identify each visible garment")) {
    return claudeResponse(JSON.stringify({
      detected: [
        { detected_category: "Top", name: "Navy Knit Polo", color: "Navy", style: "Smart Casual", season: "All Seasons", details: "Fine knit, short sleeve", pairs_with: "Chinos, jeans" },
        { detected_category: "Bottom", name: "Stone Chinos", color: "Tan", style: "Casual", season: "All Seasons", details: "Cotton twill", pairs_with: "Polos, oxfords" },
      ],
      scene_note: "Easy daytime outfit",
    }));
  }
  return claudeResponse(JSON.stringify({
    name: "Navy Oxford Shirt",
    category: "Tops",
    color: "Navy",
    color_alternatives: ["Indigo", "Blue"],
    style: "Smart Casual",
    season: "All Seasons",
    details: "Cotton, button-down collar",
    pairs_with: "Chinos, jeans, blazers",
  }));
}

function queryBuilder(table) {
  const state = loadState();
  const ctx = { filters: [], order: null, payload: null, mode: "select", single: false, maybe: false };

  const api = {
    select() { return api; },
    insert(rows) { ctx.mode = "insert"; ctx.payload = rows; return api; },
    upsert(rows) { ctx.mode = "upsert"; ctx.payload = rows; return api; },
    update(values) { ctx.mode = "update"; ctx.payload = values; return api; },
    delete() { ctx.mode = "delete"; return api; },
    eq(column, value) { ctx.filters.push([column, value]); return api; },
    order(column, { ascending = true } = {}) { ctx.order = { column, ascending }; return api; },
    maybeSingle() { ctx.maybe = true; ctx.single = true; return api; },
    single() { ctx.single = true; return api; },
    then(resolve, reject) { return Promise.resolve(run()).then(resolve, reject); },
  };

  function matches(row) {
    return ctx.filters.every(([column, value]) => row[column] === value);
  }

  function run() {
    const current = loadState();
    if (!current[table]) current[table] = [];

    if (ctx.mode === "select") {
      if (table === "wardrobe_items") ensureWardrobe(current);
      let rows = [...(current[table] || [])].filter(matches);
      if (ctx.order) {
        const { column, ascending } = ctx.order;
        rows.sort((a, b) => {
          if (a[column] === b[column]) return 0;
          if (a[column] == null) return 1;
          if (b[column] == null) return -1;
          return (a[column] > b[column] ? 1 : -1) * (ascending ? 1 : -1);
        });
      }
      saveState(current);
      if (ctx.single) {
        const row = rows[0] || null;
        if (!row && !ctx.maybe) return { data: null, error: { message: "No rows" } };
        return { data: row, error: null };
      }
      return { data: rows, error: null };
    }

    if (ctx.mode === "insert" || ctx.mode === "upsert") {
      const incoming = Array.isArray(ctx.payload) ? ctx.payload : [ctx.payload];
      const inserted = incoming.map((row) => ({
        id: row.id || uid(),
        created_at: row.created_at || new Date().toISOString(),
        ...row,
      }));
      if (ctx.mode === "upsert") {
        const key = table === "google_tokens" ? "user_id" : "id";
        const existing = current[table] || [];
        for (const row of inserted) {
          const idx = existing.findIndex((item) => item[key] === row[key]);
          if (idx >= 0) existing[idx] = { ...existing[idx], ...row };
          else existing.unshift(row);
        }
        current[table] = existing;
      } else {
        current[table] = [...inserted, ...(current[table] || [])];
      }
      saveState(current);
      return { data: ctx.single || !Array.isArray(ctx.payload) ? inserted[0] : inserted, error: null };
    }

    if (ctx.mode === "update") {
      current[table] = (current[table] || []).map((row) => (matches(row) ? { ...row, ...ctx.payload } : row));
      saveState(current);
      const rows = current[table].filter(matches);
      return { data: ctx.single ? rows[0] || null : rows, error: null };
    }

    if (ctx.mode === "delete") {
      current[table] = (current[table] || []).filter((row) => !matches(row));
      saveState(current);
      return { data: null, error: null };
    }

    return { data: null, error: { message: "Unsupported demo query" } };
  }

  return api;
}

const listeners = new Set();

function emit(session) {
  listeners.forEach((cb) => cb("SIGNED_IN", session));
}

export function createDemoClient() {
  return {
    auth: {
      async getSession() {
        return { data: { session: loadState().session } };
      },
      onAuthStateChange(callback) {
        listeners.add(callback);
        return { data: { subscription: { unsubscribe: () => listeners.delete(callback) } } };
      },
      async signUp({ email }) {
        const session = {
          access_token: "demo-token",
          user: { id: "demo-user", email },
        };
        const state = loadState();
        state.session = session;
        state.profiles = [{
          id: "demo-user",
          style_preference: "mens",
          keep_selfies: true,
          enhance_photos_default: false,
        }];
        saveState(state);
        emit(session);
        return { data: { user: session.user, session }, error: null };
      },
      async signInWithPassword({ email }) {
        return this.signUp({ email });
      },
      async signInWithOAuth() {
        return { data: {}, error: { message: "Apple sign-in is unavailable in preview mode." } };
      },
      async signInWithIdToken() {
        return { data: {}, error: { message: "Apple sign-in is unavailable in preview mode." } };
      },
      async resetPasswordForEmail() {
        return { data: {}, error: null };
      },
      async signOut() {
        const state = loadState();
        state.session = null;
        saveState(state);
        emit(null);
        return { error: null };
      },
      async getUser() {
        const session = loadState().session;
        return { data: { user: session?.user || null }, error: null };
      },
    },
    from(table) {
      return queryBuilder(table);
    },
    storage: {
      from() {
        return {
          async upload(path, blob) {
            const dataUrl = await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result);
              reader.readAsDataURL(blob);
            });
            const state = loadState();
            state.files = state.files || {};
            state.files[path] = dataUrl;
            saveState(state);
            return { data: { path }, error: null };
          },
          getPublicUrl(path) {
            const state = loadState();
            return { data: { publicUrl: state.files?.[path] || "" } };
          },
          async createSignedUrl(path) {
            const state = loadState();
            return { data: { signedUrl: state.files?.[path] || path }, error: null };
          },
          async remove(paths) {
            const state = loadState();
            for (const path of paths || []) delete state.files?.[path];
            saveState(state);
            return { data: paths, error: null };
          },
        };
      },
    },
  };
}
