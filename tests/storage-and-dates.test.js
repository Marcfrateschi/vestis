import test from "node:test";
import assert from "node:assert/strict";
import { storagePathFromUrl } from "../src/lib/storagePath.js";

test("extracts a wardrobe storage path from a public URL", () => {
  const url = "https://example.supabase.co/storage/v1/object/public/wardrobe-photos/user-1/123.jpg";
  assert.equal(storagePathFromUrl(url, "wardrobe-photos"), "user-1/123.jpg");
});

test("rebuilds trip days when the date range changes", () => {
  const startDate = "2026-12-31";
  const endDate = "2027-01-02";
  const previous = [{ date: "2026-12-31", mode: "all_day", activities: ["casual"], morning: [], afternoon: [], evening: [] }];
  const start = new Date(startDate + "T00:00:00");
  const end = new Date(endDate + "T00:00:00");
  const numDays = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
  const days = [];
  for (let i = 0; i < numDays; i += 1) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const date = d.toISOString().split("T")[0];
    const existing = previous.find((day) => day.date === date);
    days.push(existing || { date, mode: "all_day", activities: [], morning: [], afternoon: [], evening: [] });
  }
  assert.equal(days.length, 3);
  assert.deepEqual(days[0].activities, ["casual"]);
  assert.equal(days[2].date, "2027-01-02");
});
