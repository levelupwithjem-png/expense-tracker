"use client";

import { Search, X } from "lucide-react";
import { CATEGORIES, type SortKey } from "@/types/expense";
import { CATEGORY_META } from "@/lib/categories";
import { DATE_PRESETS, type DatePreset } from "@/lib/dates";
import type { ExpenseFiltersApi } from "@/hooks/useExpenseFilters";

const SORTS: { id: SortKey; label: string }[] = [
  { id: "date-desc", label: "Newest first" },
  { id: "date-asc", label: "Oldest first" },
  { id: "amount-desc", label: "Highest amount" },
  { id: "amount-asc", label: "Lowest amount" },
];

const selectCls =
  "rounded-xl border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-sm text-slate-700 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/15";

export function FilterBar({ api }: { api: ExpenseFiltersApi }) {
  const { filters, preset, setSearch, setSort, toggleCategory, clearCategories, applyPreset, setRange, reset, activeCount, rangeError } = api;

  return (
    <div className="card space-y-4 p-4 sm:p-5">
      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search descriptions…"
            aria-label="Search expenses"
            className="input pl-9"
          />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <select
            aria-label="Date range"
            value={preset}
            onChange={(e) => e.target.value !== "custom" && applyPreset(e.target.value as DatePreset)}
            className={selectCls}
          >
            {DATE_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
            <option value="custom">Custom range</option>
          </select>
          <select aria-label="Sort by" value={filters.sort} onChange={(e) => setSort(e.target.value as SortKey)} className={selectCls}>
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="from-date">
            From date
          </label>
          <input
            id="from-date"
            type="date"
            value={filters.from}
            max={filters.to || undefined}
            onChange={(e) => setRange("from", e.target.value)}
            className={`input w-full py-2 sm:w-40 ${rangeError ? "input-error" : ""}`}
          />
          <span className="text-sm text-slate-400">to</span>
          <label className="sr-only" htmlFor="to-date">
            To date
          </label>
          <input
            id="to-date"
            type="date"
            value={filters.to}
            min={filters.from || undefined}
            onChange={(e) => setRange("to", e.target.value)}
            className={`input w-full py-2 sm:w-40 ${rangeError ? "input-error" : ""}`}
          />
        </div>
        {rangeError && (
          <p className="text-xs font-medium text-red-600" role="alert">
            {rangeError}
          </p>
        )}
        {activeCount > 0 && (
          <button onClick={reset} className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-800 sm:ml-auto">
            <X className="h-4 w-4" aria-hidden /> Clear filters ({activeCount})
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <button
          onClick={clearCategories}
          aria-pressed={filters.categories.length === 0}
          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
            filters.categories.length === 0
              ? "border-slate-900 bg-slate-900 text-white"
              : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
          }`}
        >
          All categories
        </button>
        {CATEGORIES.map((c) => {
          const active = filters.categories.includes(c);
          const { color, icon: Icon } = CATEGORY_META[c];
          return (
            <button
              key={c}
              onClick={() => toggleCategory(c)}
              aria-pressed={active}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                active ? "border-indigo-500 bg-indigo-50 text-indigo-900" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              <Icon className="h-3.5 w-3.5" style={{ color }} aria-hidden />
              {c}
            </button>
          );
        })}
      </div>
    </div>
  );
}
