import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import millify from "millify";
import { useGetCryptosQuery } from "../services/cryptoApi";
import useDebounce from "../hooks/useDebounce";
import CoinSearch, { matchesCoin } from "./CoinSearch";
import { CardGridSkeleton } from "./Skeleton";

const SEARCH_DELAY_MS = 300;

const NoResults = ({ query, total, onClear }) => (
  <div className="flex flex-col items-center text-center py-16 px-4 rounded-lg border border-dashed border-slate-300 bg-slate-50">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="w-12 h-12 text-slate-300">
      <circle cx="11" cy="11" r="7" />
      <path strokeLinecap="round" d="M20 20l-3.5-3.5M8.5 8.5l5 5M13.5 8.5l-5 5" />
    </svg>
    <h2 className="mt-4 text-lg font-semibold text-slate-800">
      No coins found for “{query.trim()}”
    </h2>
    <p className="mt-1 text-sm text-slate-500">
      We searched the top {total} cryptocurrencies by name and symbol. Check the spelling or try another coin.
    </p>
    <button
      type="button"
      onClick={onClear}
      className="mt-5 rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
    >
      Clear search
    </button>
  </div>
);

const Cryptocurrencies = ({ limited }) => {
  const count = limited ? 10 : 100;
  const { data: cryptoList, isFetching } = useGetCryptosQuery(count);
  const coins = useMemo(() => cryptoList?.data?.coins ?? [], [cryptoList]);

  // `inputValue` follows every key press; the grid filters on the debounced copy.
  const [inputValue, setInputValue] = useState("");
  const query = useDebounce(inputValue, SEARCH_DELAY_MS);

  const cryptoData = useMemo(
    () => coins.filter((coin) => matchesCoin(coin, query)),
    [coins, query]
  );

  return (
    <div>
      {!limited && (
        <div className="mt-8 mb-6">
          {/* Same title row as the Exchanges page: 40px tall, 32px from the top,
              lined up with the logo. Search sits on the right on wider screens. */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h1 className="h-10 flex items-center text-xl sm:text-3xl font-bold">
              Cryptocurrencies
            </h1>
            <CoinSearch
              value={inputValue}
              onChange={setInputValue}
              query={query}
              coins={coins}
              className="md:w-80 lg:w-96"
            />
          </div>
          {/* Fixed height so the grid doesn't move when the text changes */}
          <p className="h-5 mt-2 text-sm text-slate-500" aria-live="polite">
            {isFetching
              ? "Loading the top cryptocurrencies…"
              : query.trim()
              ? `${cryptoData.length} of ${coins.length} coins match “${query.trim()}”`
              : `Top ${coins.length} cryptocurrencies by market cap`}
          </p>
        </div>
      )}
      {/* The search box stays in place while loading; only the grid is swapped,
          so the cards don't jump down when data arrives. */}
      {isFetching ? (
        <CardGridSkeleton count={limited ? 10 : 12} />
      ) : cryptoData.length === 0 && query.trim() ? (
        <NoResults query={query} total={coins.length} onClear={() => setInputValue("")} />
      ) : (
      <div className={`grid xl:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-4 `}>
        {cryptoData.map((currency, i) => {
          const change = Number(currency.change);
          const isUp = change >= 0;
          return (
          <div
            // keyed by coin, so search results animate in as their own cards
            key={currency.uuid}
            className="border-2 shadow-lg rounded-md p-6 motion-safe:transition motion-safe:duration-200 motion-safe:ease-out hover:shadow-xl motion-safe:hover:scale-105 motion-safe:animate-fade-in-up"
            style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}
          >
            <Link to={`/crypto/${currency.uuid}`}>

                <div className="flex justify-between">
                  <h2 className="font-bold text-lg">
                    {currency.rank}. {currency.name}
                  </h2>
                  <img
                    src={currency.iconUrl}
                    alt=""
                    className="w-8 h-8"
                  />
                </div>
                <div className="mt-10">
                <h3 className="py-1.5">Price: {millify(currency.price)}</h3>
                <h3 className="py-1.5">Market: {millify(currency.marketCap)}</h3>
                <h3 className="py-1.5">
                  Daily:{" "}
                  <span className={`font-semibold ${isUp ? "text-green-600" : "text-red-600"}`}>
                    {isUp ? "▲" : "▼"} {millify(Math.abs(change))}%
                  </span>
                </h3>
              </div>

            </Link>
          </div>
          );
        })}
      </div>
      )}
    </div>
  );
};

export default Cryptocurrencies;
