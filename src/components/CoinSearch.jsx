import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const MAX_SUGGESTIONS = 6;

// Name or symbol contains the query (case-insensitive).
export const matchesCoin = (coin, query) => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return coin.name.toLowerCase().includes(q) || coin.symbol?.toLowerCase().includes(q);
};

// Coins whose name or symbol *starts* with the query come first, then the rest.
const rankSuggestions = (coins, query) => {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const starts = [];
  const contains = [];
  for (const coin of coins) {
    if (!matchesCoin(coin, q)) continue;
    const name = coin.name.toLowerCase();
    const symbol = coin.symbol?.toLowerCase() ?? "";
    (name.startsWith(q) || symbol.startsWith(q) ? starts : contains).push(coin);
  }
  return [...starts, ...contains].slice(0, MAX_SUGGESTIONS);
};

// Bold the part of `text` that matches the query.
const Highlight = ({ text, query }) => {
  const q = query.trim();
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i === -1) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-transparent font-bold text-slate-900">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
};

const SearchIcon = (props) => (
  <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" {...props}>
    <path
      fillRule="evenodd"
      d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.45 4.39l3.08 3.08a.75.75 0 11-1.06 1.06l-3.08-3.08A7 7 0 012 9z"
      clipRule="evenodd"
    />
  </svg>
);

/**
 * Search box with an autocomplete list.
 * - `value` / `onChange`: the text in the box (updated on every key press).
 * - `query`: the debounced text; suggestions are worked out from this.
 * - `coins`: the coins to suggest from.
 * Picking a suggestion opens that coin's page.
 */
const CoinSearch = ({ value, onChange, query, coins = [], className = "" }) => {
  const navigate = useNavigate();
  const listId = useId();
  const wrapperRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const suggestions = useMemo(() => rankSuggestions(coins, query), [coins, query]);
  const showList = open && suggestions.length > 0 && value.trim() !== "";

  // New suggestions: nothing highlighted until the user presses ↓.
  useEffect(() => setActive(-1), [suggestions]);

  // Close when clicking anywhere outside the search box.
  useEffect(() => {
    const onClick = (e) => {
      if (!wrapperRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const choose = (coin) => {
    setOpen(false);
    navigate(`/crypto/${coin.uuid}`);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (suggestions.length ? (i + 1) % suggestions.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (suggestions.length ? (i <= 0 ? suggestions.length - 1 : i - 1) : -1));
    } else if (e.key === "Enter") {
      if (showList && active >= 0) {
        e.preventDefault();
        choose(suggestions[active]);
      } else {
        setOpen(false); // keep the filtered grid, just hide the list
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} className={`relative w-full text-left ${className}`}>
      <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
      <input
        type="text"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
        aria-label="Search cryptocurrencies"
        className="w-full h-10 rounded-md border border-slate-300 bg-white pl-9 pr-9 shadow-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
        value={value}
        placeholder="Search by name or symbol"
        autoComplete="off"
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        // also reopen on click: after Esc the box still has focus, so onFocus won't fire
        onClick={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center w-6 h-6 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          onClick={() => {
            onChange("");
            setOpen(false);
          }}
        >
          ×
        </button>
      )}

      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 w-full overflow-hidden rounded-md border border-slate-200 bg-white py-1 shadow-lg"
        >
          {suggestions.map((coin, i) => (
            <li
              key={coin.uuid}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={`flex items-center gap-3 px-3 py-2 cursor-pointer ${
                i === active ? "bg-sky-50" : "hover:bg-slate-50"
              }`}
              // mousedown (not click) so it runs before the input loses focus
              onMouseDown={(e) => {
                e.preventDefault();
                choose(coin);
              }}
              onMouseEnter={() => setActive(i)}
            >
              <img src={coin.iconUrl} alt="" className="w-6 h-6 shrink-0" />
              <span className="flex-1 min-w-0 truncate text-slate-700">
                <Highlight text={coin.name} query={query} />
              </span>
              <span className="shrink-0 text-xs font-semibold text-slate-400">
                <Highlight text={coin.symbol ?? ""} query={query} />
              </span>
              <span className="shrink-0 text-xs text-slate-400 tabular-nums">#{coin.rank}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CoinSearch;
