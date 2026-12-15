"use client";

import { useCallback, useMemo, useState } from "react";
import type { Category, ExpenseFilters, SortKey } from "@/types/expense";
import { presetRange, type DatePreset } from "@/lib/dates";

export const DEFAULT_FILTERS: ExpenseFilters = { search: "", categories: [], from: "", to: "", sort: "date-desc" };

export function useExpenseFilters() {
  const [filters, setFilters] = useState<ExpenseFilters>(DEFAULT_FILTERS);
  const [preset, setPreset] = useState<DatePreset | "custom">("all");

  const setSearch = useCallback((search: string) => setFilters((f) => ({ ...f, search })), []);
  const setSort = useCallback((sort: SortKey) => setFilters((f) => ({ ...f, sort })), []);
  const toggleCategory = useCallback(
    (c: Category) =>
      setFilters((f) => ({
        ...f,
        categories: f.categories.includes(c) ? f.categories.filter((x) => x !== c) : [...f.categories, c],
      })),
    [],
  );
  const clearCategories = useCallback(() => setFilters((f) => ({ ...f, categories: [] })), []);
  const applyPreset = useCallback((p: DatePreset) => {
    setPreset(p);
    setFilters((f) => ({ ...f, ...presetRange(p) }));
  }, []);
  const setRange = useCallback((part: "from" | "to", value: string) => {
    setPreset("custom");
    setFilters((f) => ({ ...f, [part]: value }));
  }, []);
  const reset = useCallback(() => {
    setPreset("all");
    setFilters((f) => ({ ...DEFAULT_FILTERS, sort: f.sort }));
  }, []);

  const activeCount = useMemo(
    () => (filters.search.trim() ? 1 : 0) + (filters.categories.length ? 1 : 0) + (filters.from || filters.to ? 1 : 0),
    [filters],
  );
  const rangeError = filters.from && filters.to && filters.from > filters.to ? "Start date is after end date." : null;

  return { filters, preset, setSearch, setSort, toggleCategory, clearCategories, applyPreset, setRange, reset, activeCount, rangeError };
}

export type ExpenseFiltersApi = ReturnType<typeof useExpenseFilters>;
