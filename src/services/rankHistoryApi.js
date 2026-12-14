import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// Exchange ranks from ~24 hours ago, from our Netlify Function
// (netlify/functions/exchange-rank-history.mjs).
export const rankHistoryApi = createApi({
  reducerPath: "rankHistoryApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/.netlify/functions" }),
  keepUnusedDataFor: 600,
  endpoints: (builder) => ({
    getExchangeRankHistory: builder.query({
      query: () => "/exchange-rank-history",
    }),
  }),
});

export const { useGetExchangeRankHistoryQuery } = rankHistoryApi;
