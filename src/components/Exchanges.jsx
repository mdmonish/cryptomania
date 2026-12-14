import React, { useEffect, useState } from "react";
import _ from "lodash";
import { useGetExchangesQuery } from "../services/exchangesApi";
import { useGetExchangeRankHistoryQuery } from "../services/rankHistoryApi";
import Accordion from "./Accordion";
import { ListSkeleton } from "./Skeleton";

// Line under the title, like the other pages: what the list is ranked by, plus
// what the ▲/▼ arrows mean. Its height is reserved (2 lines on phones, 1 from
// md up), so the table doesn't move when the rank history arrives.
const Subtitle = ({ history }) => {
  let extra = null;
  if (history?.status === "ready") {
    extra = (
      <>
        {" · "}
        <span className="text-green-600">▲</span>
        <span className="text-red-500">▼</span> rank change in the last 24 hours
      </>
    );
  } else if (history?.status === "collecting") {
    extra = " · rank changes show after 24h of data";
  }
  return (
    <p className="h-10 md:h-5 mt-2 text-sm text-slate-500 line-clamp-2 md:truncate" aria-live="polite">
      Ranked by 24h trading volume{extra}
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

  // Same header as Cryptocurrencies and News: a 40px title row 32px from the
  // top (lined up with the logo), then the subtitle. The skeleton sits in the
  // same wrapper so loading and loaded states share this spacing.
  return (
    <div>
      <div className="mt-8 mb-6">
        <h1 className="h-10 flex items-center text-xl sm:text-3xl font-bold">Exchanges</h1>
        <Subtitle history={rankHistory} />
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
