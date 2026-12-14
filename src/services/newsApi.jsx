import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// News comes from our own Netlify Function (netlify/functions/news.mjs), which
// calls CoinStats with the API key on the server and returns English articles.
const baseUrl = "/.netlify/functions";

// CoinStats also offers "trending" (currently identical to "latest") and
// "handpicked" (only a handful of articles, mostly non-English), so they're
// left out of the dropdown. The function still accepts them.
export const NEWS_TYPES = [
  { value: "latest", label: "Latest", description: "The newest crypto headlines" },
  { value: "bullish", label: "Bullish", description: "Stories with a positive market outlook" },
  { value: "bearish", label: "Bearish", description: "Stories with a negative market outlook" },
];

export const newsApi = createApi({
  reducerPath: "newsApi",
  baseQuery: fetchBaseQuery({ baseUrl }),
  // Keep results for 10 minutes so switching pages doesn't refetch.
  keepUnusedDataFor: 600,
  endpoints: (builder) => ({
    getNews: builder.query({
      query: ({ type = "latest", count = 12 }) => `/news?type=${type}&limit=${count}`,
      transformResponse: (response) => response?.articles ?? [],
    }),
  }),
});

export const { useGetNewsQuery } = newsApi;
