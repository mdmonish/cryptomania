// GET /.netlify/functions/exchange-rank-history
//
// Returns every exchange's rank from ~24 hours ago, so the Exchanges page can
// show how far each one has moved:
//   { status: "ready", takenAt: "2026-12-13T08:00:00.000Z", ranks: { "binance": 4, ... } }
// or, while less than ~a day of history exists:
//   { status: "collecting", since: "2026-12-14T08" }

import {
  rankStore,
  listSnapshotKeys,
  snapshotFromADayAgo,
  takeSnapshot,
  hourKey,
} from "../lib/exchange-ranks.mjs";

const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });

// Snapshots change once an hour, so cache on Netlify's CDN for 10 minutes.
const CACHE_HEADERS = {
  "Cache-Control": "public, max-age=0, must-revalidate",
  "Netlify-CDN-Cache-Control": "public, durable, s-maxage=600, stale-while-revalidate=600",
};

export default async () => {
  try {
    const store = rankStore();

    // Start the history the first time anyone asks, so we don't have to wait
    // for the first scheduled run after a deploy.
    const keys = await listSnapshotKeys(store);
    if (!keys.includes(hourKey(new Date()))) {
      await takeSnapshot(store).catch((err) =>
        console.error("Could not take a snapshot on demand:", err)
      );
    }

    const { snapshot, oldestKey } = await snapshotFromADayAgo(store);
    if (!snapshot) {
      return json({ status: "collecting", since: oldestKey }, 200, CACHE_HEADERS);
    }
    return json(
      { status: "ready", takenAt: snapshot.takenAt, ranks: snapshot.ranks },
      200,
      CACHE_HEADERS
    );
  } catch (err) {
    console.error("Rank history unavailable:", err);
    return json({ status: "unavailable" }, 500);
  }
};
