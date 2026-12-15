"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Expense } from "@/types/expense";
import { useExpenseModal } from "@/context/ExpenseModalContext";
import { formatCurrency, formatDate } from "@/lib/format";
import { CategoryIcon } from "@/components/ui/CategoryBadge";

export function RecentExpenses({ expenses }: { expenses: Expense[] }) {
  const { openEdit } = useExpenseModal();
  return (
    <section className="card" aria-labelledby="recent-title">
      <div className="flex items-center justify-between px-5 pt-5 sm:px-6">
        <h2 id="recent-title" className="text-base font-semibold text-slate-900">
          Recent expenses
        </h2>
        <Link href="/expenses" className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700">
          View all <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      <ul className="mt-3 divide-y divide-slate-100">
        {expenses.map((e) => (
          <li key={e.id}>
            <button
              onClick={() => openEdit(e)}
              className="flex w-full items-center gap-3 px-5 py-3 text-left transition hover:bg-slate-50 sm:px-6"
            >
              <CategoryIcon category={e.category} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">{e.description}</p>
                <p className="text-xs text-slate-500">
                  {e.category} · {formatDate(e.date)}
                </p>
              </div>
              <span className="text-sm font-semibold tabular-nums text-slate-900">{formatCurrency(e.amountCents)}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
