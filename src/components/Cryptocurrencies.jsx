import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import millify from "millify";
import { useGetCryptosQuery } from "../services/cryptoApi";
import { CardGridSkeleton } from "./Skeleton";

const Cryptocurrencies = ({ limited }) => {
  const count = limited ? 10 : 100;
  const { data: cryptoList, isFetching } = useGetCryptosQuery(count);
  const [cryptoData, setCryptoData] = useState([]);
  const [inputValue, setInputValue] = useState("");

  
  useEffect(() => {
    const filtered = cryptoList?.data?.coins?.filter((obj) =>
      obj.name.toLowerCase().includes(inputValue.toLowerCase())
    );

    setCryptoData(filtered);
  }, [inputValue, cryptoList]);

  return (
    <div>
      {!limited && (
        <div className="text-left sm:text-center my-8">
          <input
            type="text"
            className="border px-2 py-1 md:w-96 rounded-sm shadow-lg"
            value={inputValue}
            placeholder="Search here"
            onChange={(e) => setInputValue(e.target.value)}
          />
        </div>
      )}
      {/* The search box stays in place while loading; only the grid is swapped,
          so the cards don't jump down when data arrives. */}
      {isFetching ? (
        <CardGridSkeleton count={limited ? 10 : 12} />
      ) : (
      <div className={`grid xl:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-4 `}>
        {cryptoData?.map((currency, i) => {
          const change = Number(currency.change);
          const isUp = change >= 0;
          return (
          <div
            key={i}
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
