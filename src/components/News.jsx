import React, { useState } from "react";
import moment from "moment";
import { Select } from "antd";
import { useGetNewsQuery, NEWS_TYPES } from "../services/newsApi";
import { NewsGridSkeleton } from "./Skeleton";

const NewsCard = ({ article, index }) => (
  <div
    className="border-2 shadow-lg rounded-md p-6 motion-safe:transition motion-safe:duration-200 motion-safe:ease-out hover:shadow-xl motion-safe:hover:scale-105 motion-safe:animate-fade-in-up"
    style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
  >
    <a
      href={article.link}
      target="_blank"
      rel="noreferrer"
      className="flex flex-col h-full"
    >
      <div className="flex justify-between gap-3">
        <h2 className="font-bold text-lg line-clamp-3">{article.title}</h2>
        {article.imgUrl && (
          <img
            src={article.imgUrl}
            alt=""
            loading="lazy"
            className="w-20 h-20 object-cover rounded shrink-0"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        )}
      </div>
      {article.description && (
        <p className="my-4 text-sm text-slate-600 line-clamp-3">
          {article.description}
        </p>
      )}
      <div className="flex justify-between items-center gap-2 mt-auto pt-4 text-sm">
        <p className="font-semibold truncate">{article.source}</p>
        <p className="text-slate-500 shrink-0">
          {moment(article.publishedAt).fromNow()}
        </p>
      </div>
    </a>
  </div>
);

const News = ({ limited }) => {
  const [newsType, setNewsType] = useState("latest");
  const count = limited ? 6 : 30;
  const {
    data: articles = [],
    isFetching,
    isError,
    refetch,
  } = useGetNewsQuery({ type: newsType, count });

  const feed = NEWS_TYPES.find((t) => t.value === newsType);

  return (
    <div>
      {!limited && (
        <div className="mt-8 mb-6">
          {/* Same title row as Exchanges and Cryptocurrencies: 40px tall, 32px
              from the top, lined up with the logo; the feed picker on the right. */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h1 className="h-10 flex items-center text-xl sm:text-3xl font-bold">
              Trending News
            </h1>
            <Select
              size="large"
              value={newsType}
              className="w-full md:w-48 font-semibold"
              onChange={setNewsType}
              options={NEWS_TYPES}
              aria-label="News feed"
            />
          </div>
          <p className="h-5 mt-2 text-sm text-slate-500 truncate" aria-live="polite">
            {feed?.description}
          </p>
        </div>
      )}

      {isFetching ? (
        <NewsGridSkeleton count={limited ? 6 : 9} />
      ) : isError ? (
        <div className="py-12 text-center">
          <p className="text-slate-600">Couldn't load the news right now.</p>
          <button
            onClick={refetch}
            className="mt-3 text-sky-600 font-semibold underline"
          >
            Try again
          </button>
        </div>
      ) : articles.length === 0 ? (
        <p className="py-12 text-center text-slate-600">
          No English news in this feed right now. Try another category.
        </p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {articles.map((article, i) => (
            <NewsCard key={article.id} article={article} index={i} />
          ))}
        </div>
      )}
    </div>
  );
};

export default News;
