"use client";

import { useMemo, useState } from "react";
import type { Expense } from "@/types/expense";
import { categoryTotals, sumCents } from "@/lib/analytics";
import { CATEGORY_META } from "@/lib/categories";
import { addMonths, monthKey, monthKeyOf, toISODate, startOfMonth } from "@/lib/dates";
import { formatCurrency, formatPercent } from "@/lib/format";
import { CategoryIcon } from "@/components/ui/CategoryBadge";

type Period = "month" | "6m" | "all";
const PERIODS: { id: Period; label: string }[] = [
  { id: "month", label: "This month" },
  { id: "6m", label: "6 months" },
  { id: "all", label: "All time" },
];

export function CategoryBreakdown({ expenses }: { expenses: Expense[] }) {
  const [period, setPeriod] = useState<Period>("month");

  const scoped = useMemo(() => {
    const now = new Date();
    if (period === "month") return expenses.filter((e) => monthKey(e.date) === monthKeyOf(now));
    if (period === "6m") {
      const from = toISODate(startOfMonth(addMonths(now, -5)));
      return expenses.filter((e) => e.date >= from);
    }
    return expenses;
  }, [expenses, period]);

  const totals = categoryTotals(scoped);
  const total = sumCents(scoped);
  const max = Math.max(1, ...totals.map((t) => t.cents));

  return (
    <section className="card p-5 sm:p-6" aria-labelledby="cat-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="cat-title" className="text-base font-semibold text-slate-900">
            Spending by category
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">{formatCurrency(total)} total</p>
        </div>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as Period)}
          className="rounded-lg border border-slate-200 bg-white py-1 pl-2.5 pr-8 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          aria-label="Period"
        >
          {PERIODS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      {/* Part-to-whole strip */}
      {total > 0 && (
        <div className="mt-5 flex h-2.5 gap-[2px] overflow-hidden rounded-full" aria-hidden>
          {totals
            .filter((t) => t.cents > 0)
            .map((t) => (
              <div
                key={t.category}
                title={`${t.category}: ${formatPercent(t.share * 100)}`}
                style={{ flexGrow: t.cents, backgroundColor: CATEGORY_META[t.category].color }}
              />
            ))}
        </div>
      )}

      <ul className="mt-5 space-y-4">
        {totals.map((t) => (
          <li key={t.category} className="flex items-center gap-3" title={`${t.count} expense${t.count === 1 ? "" : "s"}`}>
            <CategoryIcon category={t.category} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="truncate font-medium text-slate-700">{t.category}</span>
                <span className="shrink-0 tabular-nums">
                  <span className="font-semibold text-slate-900">{formatCurrency(t.cents)}</span>
                  <span className="ml-2 inline-block w-10 text-right text-xs text-slate-500">
                    {total ? formatPercent(t.share * 100) : "—"}
                  </span>
                </span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${(t.cents / max) * 100}%`, backgroundColor: CATEGORY_META[t.category].color }}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
