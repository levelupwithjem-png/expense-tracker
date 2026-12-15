"use client";

import { useEffect, useState } from "react";
import { Pencil, SearchX, Trash2 } from "lucide-react";
import type { Expense } from "@/types/expense";
import { useExpenses } from "@/context/ExpenseContext";
import { useExpenseModal } from "@/context/ExpenseModalContext";
import { formatCurrency, formatDate } from "@/lib/format";
import { CategoryBadge, CategoryIcon } from "@/components/ui/CategoryBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

const PAGE = 25;

export function ExpenseList({ expenses, onClearFilters }: { expenses: Expense[]; onClearFilters: () => void }) {
  const { deleteExpense } = useExpenses();
  const { openEdit } = useExpenseModal();
  const [pendingDelete, setPendingDelete] = useState<Expense | null>(null);
  const [limit, setLimit] = useState(PAGE);

  useEffect(() => setLimit(PAGE), [expenses.length]);

  if (expenses.length === 0) {
    return (
      <div className="card flex flex-col items-center px-6 py-14 text-center">
        <SearchX className="h-10 w-10 text-slate-300" aria-hidden />
        <h3 className="mt-4 font-semibold text-slate-900">No matching expenses</h3>
        <p className="mt-1 text-sm text-slate-500">Try a different search term, category or date range.</p>
        <button onClick={onClearFilters} className="btn-secondary mt-5">
          Clear filters
        </button>
      </div>
    );
  }

  const visible = expenses.slice(0, limit);
  const actions = (e: Expense) => (
    <div className="flex justify-end gap-1">
      <button onClick={() => openEdit(e)} className="icon-btn" aria-label={`Edit ${e.description}`} title="Edit">
        <Pencil className="h-4 w-4" />
      </button>
      <button
        onClick={() => setPendingDelete(e)}
        className="icon-btn hover:bg-red-50 hover:text-red-600"
        aria-label={`Delete ${e.description}`}
        title="Delete"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );

  return (
    <>
      <div className="card overflow-hidden">
        {/* Desktop table */}
        <table className="hidden w-full text-sm md:table">
          <thead className="bg-slate-50/80">
            <tr className="text-left text-xs font-medium uppercase tracking-wide text-slate-500">
              <th className="px-6 py-3 font-medium">Description</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 text-right font-medium">Amount</th>
              <th className="w-28 px-6 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.map((e) => (
              <tr key={e.id} className="group transition hover:bg-slate-50/70">
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-3">
                    <CategoryIcon category={e.category} size="sm" />
                    <span className="font-medium text-slate-900">{e.description}</span>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <CategoryBadge category={e.category} />
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-slate-500">{formatDate(e.date)}</td>
                <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold tabular-nums text-slate-900">
                  {formatCurrency(e.amountCents)}
                </td>
                <td className="px-6 py-3.5 opacity-100 transition md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
                  {actions(e)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Mobile cards */}
        <ul className="divide-y divide-slate-100 md:hidden">
          {visible.map((e) => (
            <li key={e.id} className="flex items-center gap-3 px-4 py-3">
              <CategoryIcon category={e.category} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">{e.description}</p>
                <p className="text-xs text-slate-500">
                  {e.category} · {formatDate(e.date)}
                </p>
              </div>
              <span className="text-sm font-semibold tabular-nums text-slate-900">{formatCurrency(e.amountCents)}</span>
              {actions(e)}
            </li>
          ))}
        </ul>

        {expenses.length > limit && (
          <div className="border-t border-slate-100 p-3 text-center">
            <button onClick={() => setLimit((l) => l + PAGE)} className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
              Show more ({expenses.length - limit} remaining)
            </button>
          </div>
        )}
      </div>

      {pendingDelete && (
        <ConfirmDialog
          title="Delete expense?"
          message={`“${pendingDelete.description}” (${formatCurrency(pendingDelete.amountCents)} on ${formatDate(pendingDelete.date)}) will be removed. You can undo this right after.`}
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => {
            deleteExpense(pendingDelete.id);
            setPendingDelete(null);
          }}
        />
      )}
    </>
  );
}
