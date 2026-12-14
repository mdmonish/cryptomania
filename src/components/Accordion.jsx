import React from "react";
import millify from "millify";

// Column layout shared by the header, every row and the loading skeleton, so
// they always line up. Phone: name | volume | toggle. sm and up: all columns.
export const ROW_GRID =
  "grid items-center gap-x-4 grid-cols-[minmax(0,1fr)_auto_2rem] " +
  "sm:grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.2fr)_2rem]";

export const TableHeader = () => (
  <div
    className={`${ROW_GRID} px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500`}
  >
    <span>Exchange</span>
    <span className="text-right">24h Volume</span>
    <span className="hidden sm:block text-right">Markets</span>
    <span className="hidden sm:block text-right">Confidence</span>
    <span aria-hidden="true" />
  </div>
);

// Descriptions are mostly plain text; one or two contain <br> tags.
const cleanDescription = (html = "") =>
  html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

// Coinpaprika's confidence score is 0–1: how trustworthy the reported volume is.
const Confidence = ({ score }) => {
  if (score == null) return <span className="text-slate-400">—</span>;
  const pct = Math.round(score * 100);
  const color =
    pct >= 60 ? "bg-green-500" : pct >= 30 ? "bg-amber-400" : "bg-red-400";
  return (
    <span className="inline-flex items-center justify-end gap-2">
      <span className="hidden md:block w-16 h-1.5 rounded-full bg-slate-200 overflow-hidden">
        <span className={`block h-full ${color}`} style={{ width: `${pct}%` }} />
      </span>
      <span className="w-10 text-right">{pct}%</span>
    </span>
  );
};

// ▲/▼ next to the rank badge: places moved since ~24 hours ago.
// `previousRanks` is null until there's enough history; the slot keeps its
// width either way so names stay lined up and nothing shifts.
// Phones: the arrow hangs just under the rank badge without taking up space,
// so the badge stays level with the name and the row height never changes.
// sm and up: it sits beside the badge in a fixed-width slot.
export const RANK_GROUP =
  "relative shrink-0 flex sm:static sm:items-center sm:gap-3";
export const RANK_MOVE_SLOT =
  "absolute left-0 right-0 top-full mt-0.5 h-4 leading-4 text-center text-[11px] " +
  "sm:static sm:mt-0 sm:w-9 sm:text-left sm:text-xs";

const RankMove = ({ current, previous, hasHistory }) => {
  let content = null;
  let label;
  if (hasHistory && previous == null) {
    content = <span className="text-[10px] font-bold tracking-wide text-sky-600">NEW</span>;
    label = "New in the ranking in the last 24 hours";
  } else if (hasHistory) {
    const moved = previous - current; // positive = moved up the list
    if (moved > 0) {
      content = <span className="text-green-600">▲{moved}</span>;
      label = `Up ${moved} place${moved > 1 ? "s" : ""} in the last 24 hours (was #${previous})`;
    } else if (moved < 0) {
      content = <span className="text-red-500">▼{-moved}</span>;
      label = `Down ${-moved} place${moved < -1 ? "s" : ""} in the last 24 hours (was #${previous})`;
    } else {
      content = <span className="text-slate-300">–</span>;
      label = "No change in the last 24 hours";
    }
  }
  return (
    <span
      className={`${RANK_MOVE_SLOT} font-semibold tabular-nums`}
      title={label}
      aria-label={label}
    >
      {content}
    </span>
  );
};

const Chevron = ({ open }) => (
  <span
    className={`flex items-center justify-center w-8 h-8 rounded-full motion-safe:transition-colors ${
      open
        ? "bg-sky-100 text-sky-700"
        : "bg-slate-100 text-slate-500 group-hover:bg-slate-200 group-hover:text-slate-700"
    }`}
  >
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={`w-5 h-5 motion-safe:transition-transform motion-safe:duration-200 ${
        open ? "rotate-180" : ""
      }`}
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  </span>
);

const DetailsPanel = ({ ex }) => {
  const description = cleanDescription(ex.description || "");
  const website = ex.links?.website?.[0];

  return (
    <div className="px-4 pb-5 pt-1 text-sm">
      {description ? (
        <p className="text-slate-600 leading-relaxed whitespace-pre-line max-w-3xl">
          {description}
        </p>
      ) : (
        <p className="flex items-center gap-2 text-slate-500 italic">
          <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="w-4 h-4 shrink-0 text-slate-400">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z"
              clipRule="evenodd"
            />
          </svg>
          No description is available for {ex.name} yet.
        </p>
      )}
      {website && (
        <a
          href={website}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 mt-3 font-semibold text-sky-600 hover:text-sky-700 hover:underline"
        >
          Visit website
          <span aria-hidden="true">↗</span>
        </a>
      )}
    </div>
  );
};

const Accordion = ({ items, active, setActive, previousRanks = null }) => {
  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
      <TableHeader />
      {items?.map((ex, index) => {
        const isOpen = index === active;
        const volume = ex.quotes?.USD?.reported_volume_24h;
        return (
          <div
            key={ex.id ?? index}
            className={`border-b border-slate-100 last:border-b-0 ${isOpen ? "bg-slate-50" : ""}`}
          >
            <button
              type="button"
              className={`group w-full text-left ${ROW_GRID} px-4 py-3.5 hover:bg-slate-50 motion-safe:transition-colors motion-safe:duration-150`}
              onClick={() => setActive(isOpen ? -1 : index)}
              aria-expanded={isOpen}
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className={RANK_GROUP}>
                  <span className="min-w-[2.5rem] text-center rounded-md bg-slate-100 group-hover:bg-white px-1.5 py-0.5 text-xs font-semibold text-slate-500 tabular-nums">
                    #{ex.reported_rank}
                  </span>
                  <RankMove
                    current={ex.reported_rank}
                    previous={previousRanks?.[ex.id]}
                    hasHistory={!!previousRanks}
                  />
                </span>
                <span className="font-semibold text-slate-800 truncate">{ex.name}</span>
              </span>
              <span className="text-right font-medium text-slate-800 tabular-nums">
                {volume != null ? `$${millify(volume)}` : "—"}
              </span>
              <span className="hidden sm:block text-right text-slate-600 tabular-nums">
                {ex.markets?.toLocaleString() ?? "—"}
              </span>
              <span className="hidden sm:flex justify-end text-slate-600 tabular-nums">
                <Confidence score={ex.confidence_score} />
              </span>
              <Chevron open={isOpen} />
            </button>
            {/* Animating grid rows from 0fr to 1fr lets the panel slide open to its natural height */}
            <div
              className={`grid motion-safe:transition-[grid-template-rows] motion-safe:duration-300 motion-safe:ease-out ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
              aria-hidden={!isOpen}
              // keep the hidden "Visit website" link out of the Tab order
              {...(!isOpen && { inert: "" })}
            >
              <div className="overflow-hidden">
                <DetailsPanel ex={ex} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Accordion;
