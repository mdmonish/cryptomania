import React, { useEffect, useState } from "react";
import _ from "lodash";
import { useGetExchangesQuery } from "../services/exchangesApi";
import { useGetExchangeRankHistoryQuery } from "../services/rankHistoryApi";
import Accordion from "./Accordion";
import { ListSkeleton } from "./Skeleton";

// Short note explaining the ▲/▼ arrows, shown at the right of the page title.
// It sits in a fixed-height row, so nothing moves when the history loads.
const RankLegend = ({ history }) => {
  let text = null;
  if (history?.status === "ready") {
    text = (
      <>
        <span className="text-green-600">▲</span>
        <span className="text-red-500">▼</span> Rank change in the last 24 hours
      </>
    );
  } else if (history?.status === "collecting") {
    text = "Rank changes will appear once 24 hours of history has been collected.";
  }
  return (
    <p className="flex justify-end items-center gap-1 text-xs text-slate-500 text-right">
      {text}
    </p>
  );
};

const Exchanges = () => {
  const { data: exchanges, isFetching } = useGetExchangesQuery();
  // Separate request; the table shows straight away and arrows fill in after.
  const { data: rankHistory } = useGetExchangeRankHistoryQuery();
  const previousRanks = rankHistory?.status === "ready" ? rankHistory.ranks : null;
  const [exchangesList, setExchangesList] = useState([]);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    if (!isFetching) {
      const filtered = _.sortBy(
        exchanges?.filter(val => val.reported_rank),
        ["reported_rank"]
      );
      setExchangesList(filtered);
    }
  }, [isFetching, exchanges]);

  // Title row: 32px from the top and 40px tall, the same as the logo row in the
  // sidebar, so "Exchanges" lines up with "CryptoMania". The skeleton sits in
  // the same wrapper so loading and loaded states share this spacing.
  return (
    <div>
      <div className="flex items-center justify-between gap-4 h-10 mt-8 mb-6">
        <h1 className="text-xl sm:text-3xl font-bold">Exchanges</h1>
        <RankLegend history={rankHistory} />
      </div>
      {isFetching ? (
        <ListSkeleton />
      ) : (
        <Accordion
          items={exchangesList}
          active={activeIndex}
          setActive={setActiveIndex}
          previousRanks={previousRanks}
        />
      )}
    </div>
  );
};

export default Exchanges;
