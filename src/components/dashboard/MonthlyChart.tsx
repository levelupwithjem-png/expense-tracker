"use client";

import { useState } from "react";
import type { MonthTotal } from "@/lib/analytics";
import { formatCurrency, formatCurrencyCompact, formatMonth } from "@/lib/format";

function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0, 2500, 5000, 7500, 10000];
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw)!;
  const top = Math.ceil(max / step) * step;
  return Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
}

export function MonthlyChart({ data }: { data: MonthTotal[] }) {
  const [view, setView] = useState<"chart" | "table">("chart");
  const [active, setActive] = useState<number | null>(null);
  const ticks = niceTicks(Math.max(...data.map((d) => d.cents)));
  const top = ticks[ticks.length - 1];
  const avg = data.reduce((s, d) => s + d.cents, 0) / data.length;

  return (
    <section className="card p-5 sm:p-6" aria-labelledby="monthly-title">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="monthly-title" className="text-base font-semibold text-slate-900">
            Monthly spending
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Last {data.length} months · avg {formatCurrency(Math.round(avg))}/mo
          </p>
        </div>
        <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-medium" role="tablist" aria-label="Display as">
          {(["chart", "table"] as const).map((v) => (
            <button
              key={v}
              role="tab"
              aria-selected={view === v}
              onClick={() => setView(v)}
              className={`rounded-md px-2.5 py-1 capitalize transition ${view === v ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {view === "table" ? (
        <table className="mt-5 w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="py-2 font-medium">Month</th>
              <th className="py-2 text-right font-medium">Expenses</th>
              <th className="py-2 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {[...data].reverse().map((d) => (
              <tr key={d.key} className="border-b border-slate-50 last:border-0">
                <td className="py-2 text-slate-700">{formatMonth(d.key, true)}</td>
                <td className="py-2 text-right tabular-nums text-slate-500">{d.count}</td>
                <td className="py-2 text-right font-medium tabular-nums text-slate-900">{formatCurrency(d.cents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="mt-6 flex gap-3">
          {/* Y axis labels */}
          <div className="relative h-56 w-12 shrink-0 text-right text-[11px] tabular-nums text-slate-400" aria-hidden>
            {ticks.map((t) => (
              <span key={t} className="absolute right-0" style={{ bottom: `${(t / top) * 100}%`, transform: "translateY(50%)" }}>
                {formatCurrencyCompact(t)}
              </span>
            ))}
          </div>

          <div className="relative flex-1">
            {/* Gridlines */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-56" aria-hidden>
              {ticks.map((t) => (
                <div
                  key={t}
                  className={`absolute inset-x-0 border-t ${t === 0 ? "border-slate-300" : "border-dashed border-slate-100"}`}
                  style={{ bottom: `${(t / top) * 100}%` }}
                />
              ))}
            </div>

            {/* Bars */}
            <ul className="relative flex h-56 items-end" aria-label="Monthly totals">
              {data.map((d, i) => {
                const isCurrent = i === data.length - 1;
                const isActive = active === i;
                return (
                  <li
                    key={d.key}
                    className="group relative flex h-full flex-1 cursor-default items-end justify-center outline-none"
                    tabIndex={0}
                    onMouseEnter={() => setActive(i)}
                    onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    aria-label={`${formatMonth(d.key, true)}: ${formatCurrency(d.cents)}, ${d.count} expenses`}
                  >
                    {isActive && <div className="absolute inset-x-1 inset-y-0 rounded-md bg-slate-100/70" aria-hidden />}
                    <div
                      className={`relative w-[56%] max-w-12 rounded-t-[4px] transition-all duration-500 ${
                        isCurrent ? "bg-indigo-600" : "bg-indigo-300"
                      } ${isActive ? "brightness-95" : ""}`}
                      style={{ height: `${(d.cents / top) * 100}%`, minHeight: d.cents > 0 ? 2 : 0 }}
                    />
                    {isActive && (
                      <div
                        role="tooltip"
                        className={`absolute z-10 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-xs text-white shadow-lg ${
                          i === 0 ? "left-0" : i === data.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2"
                        }`}
                        style={{ bottom: `calc(${(d.cents / top) * 100}% + 8px)` }}
                      >
                        <p className="font-medium text-slate-300">{formatMonth(d.key, true)}</p>
                        <p className="mt-0.5 text-sm font-semibold tabular-nums">{formatCurrency(d.cents)}</p>
                        <p className="text-slate-400">
                          {d.count} expense{d.count === 1 ? "" : "s"}
                        </p>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            {/* X labels */}
            <div className="mt-2 flex text-xs text-slate-500" aria-hidden>
              {data.map((d, i) => (
                <span key={d.key} className={`flex-1 text-center ${i === data.length - 1 ? "font-semibold text-slate-900" : ""}`}>
                  {formatMonth(d.key)}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
