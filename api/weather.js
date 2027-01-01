import { applyCors, parseBody } from "./_cors.js";
import { guardPaidRequest } from "./_auth.js";

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");
  if (applyCors(req, res)) return;
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!(await guardPaidRequest(req, res, "weather"))) return;
  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Weather is unavailable right now." });
  }
  let body;
  try {
    body = parseBody(req);
  } catch {
    return res.status(400).json({ error: "Invalid JSON" });
  }
  const { city, lat: rawLat, lon: rawLon } = body || {};

  if (!city && (rawLat === undefined || rawLon === undefined)) {
    return res.status(400).json({ error: "Missing city or lat/lon" });
  }

  try {
    let lat, lon, fullLocation;

    if (rawLat !== undefined && rawLon !== undefined) {
      lat = rawLat;
      lon = rawLon;
      try {
        const revUrl = `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${apiKey}`;
        const revResponse = await fetch(revUrl);
        const revData = await revResponse.json();
        if (revData[0]) {
          const { name, state, country } = revData[0];
          fullLocation = state ? `${name}, ${state}` : `${name}, ${country}`;
        } else {
          fullLocation = `${Number(lat).toFixed(2)}, ${Number(lon).toFixed(2)}`;
        }
      } catch {
        fullLocation = `${Number(lat).toFixed(2)}, ${Number(lon).toFixed(2)}`;
      }
    } else {
      const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${apiKey}`;
      const geoResponse = await fetch(geoUrl);
      const geoData = await geoResponse.json();
      if (!geoResponse.ok || !geoData[0]) {
        return res.status(404).json({ error: "City not found" });
      }
      ({ lat, lon } = geoData[0]);
      const { name, country, state } = geoData[0];
      fullLocation = state ? `${name}, ${state}, ${country}` : `${name}, ${country}`;
    }

    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=imperial&appid=${apiKey}`;
    const forecastResponse = await fetch(forecastUrl);
    const forecastData = await forecastResponse.json();
    if (!forecastResponse.ok) {
      return res.status(forecastResponse.status).json({ error: "Forecast fetch failed" });
    }

    const daily = {};
    for (const item of forecastData.list || []) {
      const date = item.dt_txt.split(" ")[0];
      if (!daily[date]) {
        daily[date] = { date, temps: [], rain: 0, conditions: new Set(), humidities: [] };
      }
      daily[date].temps.push(item.main.temp);
      daily[date].rain += item.rain?.["3h"] || 0;
      daily[date].conditions.add(item.weather[0]?.main || "Clear");
      daily[date].humidities.push(item.main.humidity);
    }

    const days = Object.values(daily).map((d) => ({
      date: d.date,
      temp_low: Math.round(Math.min(...d.temps)),
      temp_high: Math.round(Math.max(...d.temps)),
      rain_mm: Math.round(d.rain * 10) / 10,
      conditions: Array.from(d.conditions).join(", "),
      avg_humidity: Math.round(d.humidities.reduce((a, b) => a + b, 0) / d.humidities.length),
    }));

    return res.status(200).json({ location: fullLocation, lat, lon, days });
  } catch (err) {
    return res.status(500).json({ error: "Weather lookup failed. Please try again.", detail: err.message });
  }
}
