// Shared helpers for exchange rank history.
//
// Coinpaprika only returns each exchange's *current* rank, so we keep our own
// history: an hourly snapshot of every exchange's rank, stored in Netlify Blobs.
// The page compares the live rank with the snapshot from ~24 hours earlier to
// show ▲/▼ movement.
//
// Snapshots use Coinpaprika's free public API (no key needed). It returns the
// same reported_rank values the page gets through RapidAPI.

import { getStore } from "@netlify/blobs";

const SOURCE_URL = "https://api.coinpaprika.com/v1/exchanges";
const STORE_NAME = "exchange-ranks";
const KEEP_HOURS = 72; // delete snapshots older than 3 days

const HOUR = 60 * 60 * 1000;

export const rankStore = () => getStore(STORE_NAME);

// One key per UTC hour, e.g. "2026-12-14T08". Sorts chronologically as text.
export const hourKey = (date) => date.toISOString().slice(0, 13);
const keyToTime = (key) => Date.parse(`${key}:00:00Z`);

export async function takeSnapshot(store = rankStore(), now = new Date()) {
  const res = await fetch(SOURCE_URL, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Coinpaprika returned ${res.status}`);
  const list = await res.json();

  const ranks = {};
  for (const ex of list) {
    if (ex.reported_rank) ranks[ex.id] = ex.reported_rank;
  }
  const key = hourKey(now);
  await store.setJSON(key, { takenAt: now.toISOString(), ranks });
  return { key, count: Object.keys(ranks).length };
}

export async function listSnapshotKeys(store = rankStore()) {
  const { blobs } = await store.list();
  return blobs.map((b) => b.key).sort();
}

// The snapshot taken closest to 24 hours ago, as long as it is at least 20
// hours old. Returns null while there isn't that much history yet.
export async function snapshotFromADayAgo(store = rankStore(), now = new Date()) {
  const keys = await listSnapshotKeys(store);
  const target = now.getTime() - 24 * HOUR;
  const oldEnough = keys.filter((k) => keyToTime(k) <= now.getTime() - 20 * HOUR);
  if (oldEnough.length === 0) return { snapshot: null, oldestKey: keys[0] ?? null };

  const closest = oldEnough.reduce((best, k) =>
    Math.abs(keyToTime(k) - target) < Math.abs(keyToTime(best) - target) ? k : best
  );
  return { snapshot: await store.get(closest, { type: "json" }), oldestKey: keys[0] };
}

export async function pruneOldSnapshots(store = rankStore(), now = new Date()) {
  const cutoff = now.getTime() - KEEP_HOURS * HOUR;
  const keys = await listSnapshotKeys(store);
  const old = keys.filter((k) => keyToTime(k) < cutoff);
  await Promise.all(old.map((k) => store.delete(k)));
  return old.length;
}
