// Netlify Function: GET /.netlify/functions/news?type=latest&limit=6
//
// Proxies CoinStats news so the API key stays on the server, and filters the
// feed down to English sources (CoinStats mixes Spanish, Turkish, French, etc.
// and has no language parameter).

const COINSTATS_URL = "https://api.coinstats.app/v1/news/type";

const NEWS_TYPES = ["latest", "trending", "handpicked", "bullish", "bearish"];

// English-language news outlets, using CoinStats' exact source names
// (from GET /v1/news/sources). Twitter/Reddit feeds and non-English editions
// are deliberately left out. Add or remove names here to change what's shown.
const ENGLISH_SOURCES = new Set([
  "36Crypto",
  "99BTC",
  "AMBCrypto",
  "Bankless",
  "BeInCrypto",
  "Benzinga",
  "BH NEWS",
  "Bitcoin Sistemi",
  "Bitcoin World",
  "Bitcoin.com",
  "Bitzo",
  "BlockchainReporter",
  "CaptainAltcoin",
  "Coin Gabbar",
  "CoinChapter",
  "CoinCu",
  "CoinDesk",
  "CoinEdition",
  "CoinGape",
  "CoinPedia",
  "Coinspeaker",
  "Cointelegraph",
  "Cointribune",
  "Cointurk News EN",
  "Crypto Adventure",
  "Crypto Breaking News",
  "CryptoDaily",
  "CryptoGlobe",
  "CryptoNewsZ",
  "Cryptonews.com",
  "Cryptonomist",
  "Cryptopolitan",
  "Cryptoticker.io",
  "DailyCoin",
  "Decrypt",
  "DL News",
  "Invezz",
  "The Bit Journal",
  "The Block",
  "The Coin Republic",
  "The Crypto Basic",
  "TheNewsCrypto",
  "U.Today",
  "Zycrypto",
]);

// Upstream fetch size. CoinStats charges per request, not per article, so we
// over-fetch and filter rather than making several calls.
const UPSTREAM_LIMIT = 100;
const MAX_LIMIT = 50;

// Cache on Netlify's CDN for 30 minutes (and serve stale for up to 1 hour while
// refreshing) so repeat visits don't spend CoinStats credits.
const CACHE_HEADERS = {
  "Cache-Control": "public, max-age=0, must-revalidate",
  "Netlify-CDN-Cache-Control":
    "public, durable, s-maxage=1800, stale-while-revalidate=3600",
};

const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });

const decodeEntities = (str = "") =>
  str
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

const toArticle = (item) => ({
  id: item.id,
  title: decodeEntities(item.title),
  description: decodeEntities(item.description || ""),
  link: item.link,
  imgUrl: item.imgUrl ? decodeEntities(item.imgUrl) : null,
  source: item.source,
  sourceLink: item.sourceLink,
  publishedAt: item.feedDate, // Unix ms
});

export default async (req) => {
  const apiKey = process.env.COINSTATS_API_KEY;
  if (!apiKey) {
    return json({ error: "News is not configured (missing COINSTATS_API_KEY)." }, 500);
  }

  const params = new URL(req.url).searchParams;
  const type = params.get("type") || "latest";
  if (!NEWS_TYPES.includes(type)) {
    return json({ error: `Unknown news type "${type}".` }, 400);
  }
  const requested = parseInt(params.get("limit"), 10);
  const limit = Number.isFinite(requested)
    ? Math.min(Math.max(requested, 1), MAX_LIMIT)
    : 12;

  let upstream;
  try {
    upstream = await fetch(`${COINSTATS_URL}/${type}?limit=${UPSTREAM_LIMIT}`, {
      headers: { "X-API-KEY": apiKey, Accept: "application/json" },
    });
  } catch (err) {
    return json({ error: "Could not reach the news provider." }, 502);
  }

  if (!upstream.ok) {
    const status = upstream.status === 429 ? 429 : 502;
    return json({ error: `News provider returned ${upstream.status}.` }, status);
  }

  const data = await upstream.json();
  // /news/type/{type} returns a bare array; /news returns { result: [...] }
  const items = Array.isArray(data) ? data : data?.result ?? [];

  const articles = items
    .filter((item) => ENGLISH_SOURCES.has(item.source) && item.title && item.link)
    .slice(0, limit)
    .map(toArticle);

  return json({ type, articles }, 200, CACHE_HEADERS);
};
