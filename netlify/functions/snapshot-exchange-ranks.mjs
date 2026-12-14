// Scheduled Netlify Function: every hour, save every exchange's current rank.
// Netlify runs it automatically once deployed (see `config.schedule`). Scheduled
// functions can't be called by URL; to run it by hand use "Run now" on the
// function's page in the Netlify dashboard, or locally:
//   npx netlify-cli functions:invoke snapshot-exchange-ranks

import { takeSnapshot, pruneOldSnapshots, rankStore } from "../lib/exchange-ranks.mjs";

export const config = { schedule: "@hourly" };

export default async () => {
  const store = rankStore();
  try {
    const { key, count } = await takeSnapshot(store);
    const removed = await pruneOldSnapshots(store);
    console.log(`Saved snapshot ${key} (${count} exchanges), removed ${removed} old snapshot(s).`);
  } catch (err) {
    console.error("Exchange rank snapshot failed:", err);
  }
};
