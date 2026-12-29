import claude from "../api/claude.js";
import weather from "../api/weather.js";
import googleToken from "../api/google-token.js";
import calendar from "../api/calendar.js";
import fashn from "../api/fashn.js";
import deleteAccount from "../api/delete-account.js";

const routes = {
  "/api/claude": claude,
  "/api/weather": weather,
  "/api/google-token": googleToken,
  "/api/calendar": calendar,
  "/api/fashn": fashn,
  "/api/delete-account": deleteAccount,
};

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) return resolve(undefined);
      try { resolve(JSON.parse(raw)); } catch { resolve(raw); }
    });
    req.on("error", reject);
  });
}

function createRes(res) {
  const api = {
    statusCode: 200,
    setHeader(key, value) { res.setHeader(key, value); return api; },
    status(code) { api.statusCode = code; return api; },
    json(payload) {
      res.statusCode = api.statusCode;
      if (!res.getHeader("Content-Type")) res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(payload));
      return api;
    },
    end(payload) {
      res.statusCode = api.statusCode;
      res.end(payload);
      return api;
    },
  };
  return api;
}

export function vestisApiPlugin() {
  return {
    name: "vestis-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split("?")[0];
        const handler = routes[path];
        if (!handler) return next();
        req.body = await readBody(req);
        try {
          await handler(req, createRes(res));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: err.message || "Server error" }));
        }
      });
    },
  };
}
