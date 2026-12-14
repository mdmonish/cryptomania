import React from "react";
import { ROW_GRID, TableHeader, RANK_GROUP, RANK_MOVE_SLOT } from "./Accordion";

// Placeholder shapes shown while data loads. Each one copies the spacing of the
// real component it stands in for (same padding, borders and line heights), so
// nothing on the page moves when the data arrives. If you change the layout of
// a card or row, change its skeleton here to match.

const Bar = ({ className = "" }) => (
  <div className={`bg-slate-200 rounded ${className}`} />
);

// One line of text: `h` is the real text's line-height box, the bar sits inside it.
const Line = ({ h = "h-6", bar = "h-4", width, className = "" }) => (
  <div className={`${h} flex items-center ${className}`}>
    <Bar className={`${bar} ${width}`} />
  </div>
);

const loadingProps = { "aria-busy": "true", "aria-label": "Loading" };

// Matches the coin cards in Cryptocurrencies.jsx
export const CardGridSkeleton = ({ count = 8 }) => (
  <div
    className="grid xl:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-4 motion-safe:animate-pulse"
    {...loadingProps}
  >
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="border-2 shadow-lg rounded-md p-6">
        <div className="flex justify-between items-center">
          <Bar className="h-5 w-2/3" />
          <div className="w-8 h-8 rounded-full bg-slate-200" />
        </div>
        {/* Each real line is an <h3 className="py-1.5">, i.e. 6px + 24px + 6px */}
        <div className="mt-10">
          {["w-1/2", "w-3/5", "w-2/5"].map((w) => (
            <div key={w} className="py-1.5">
              <Line width={w} />
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

// Matches the "Global Crypto Stats" block in Homepage.jsx
export const StatsSkeleton = ({ count = 5 }) => (
  <div
    className="grid grid-cols-1 sm:grid-cols-2 my-4 gap-3 motion-safe:animate-pulse"
    {...loadingProps}
  >
    {Array.from({ length: count }).map((_, i) => (
      <div key={i}>
        <Line h="h-8" width="w-40" />
        <Line h="h-7" bar="h-6" width="w-24" />
      </div>
    ))}
  </div>
);

// Matches the exchanges table in Accordion.jsx. It reuses the real header and
// column layout (ROW_GRID), so the two can't drift apart.
export const ListSkeleton = ({ rows = 14 }) => (
  <div
    className="rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden"
    {...loadingProps}
  >
    <TableHeader />
    <div className="motion-safe:animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="border-b border-slate-100 last:border-b-0">
          <div className={`${ROW_GRID} px-4 py-3.5`}>
            <div className="flex items-center gap-3 min-h-[2rem]">
              <span className={RANK_GROUP}>
                <Bar className="h-5 w-10 rounded-md" />
                <span className={RANK_MOVE_SLOT} />
              </span>
              <Bar className="h-4 w-2/5" />
            </div>
            <Line width="w-16" className="justify-end" />
            <Line width="w-12" className="hidden sm:flex justify-end" />
            <Line width="w-24" className="hidden sm:flex justify-end" />
            <span className="w-8 h-8" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

// Matches the news cards in News.jsx. Real cards vary with title and
// description length, so this is sized for a typical article.
export const NewsGridSkeleton = ({ count = 6 }) => (
  <div
    className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 motion-safe:animate-pulse"
    {...loadingProps}
  >
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="border-2 shadow-lg rounded-md p-6 flex flex-col">
        <div className="flex justify-between gap-3">
          <div className="flex-1">
            <Line h="h-7" bar="h-5" width="w-full" />
            <Line h="h-7" bar="h-5" width="w-4/5" />
          </div>
          <div className="w-20 h-20 rounded bg-slate-200 shrink-0" />
        </div>
        <div className="my-4">
          <Line h="h-5" bar="h-3" width="w-full" />
          <Line h="h-5" bar="h-3" width="w-full" />
          <Line h="h-5" bar="h-3" width="w-2/3" />
        </div>
        <div className="flex justify-between items-center mt-auto pt-4">
          <Line h="h-5" bar="h-3" width="w-24" />
          <Line h="h-5" bar="h-3" width="w-16" />
        </div>
      </div>
    ))}
  </div>
);
