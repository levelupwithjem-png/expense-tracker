"use client";

import { useMemo, useState } from "react";
import { Download, Trash } from "lucide-react";
import { useExpenses } from "@/context/ExpenseContext";
import { useToast } from "@/context/ToastContext";
import { useExpenseFilters } from "@/hooks/useExpenseFilters";
import { filterExpenses, sumCents } from "@/lib/analytics";
import { downloadCSV, expensesToCSV } from "@/lib/csv";
import { todayISO } from "@/lib/dates";
import { formatCurrency } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { FilterBar } from "@/components/expenses/FilterBar";
import { ExpenseList } from "@/components/expenses/ExpenseList";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadError } from "@/components/ui/LoadError";
import { Skeleton } from "@/components/ui/Skeleton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export default function ExpensesPage() {
  const { expenses, status, clearAll, restoreAll } = useExpenses();
  const { toast } = useToast();
  const filterApi = useExpenseFilters();
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => filterExpenses(expenses, filterApi.filters), [expenses, filterApi.filters]);
  const filteredTotal = sumCents(filtered);
  const hasData = status === "ready" && expenses.length > 0;

  function handleExport() {
    if (!filtered.length) return toast("Nothing to export with the current filters.", { kind: "error" });
    try {
      downloadCSV(expensesToCSV(filtered), `expenses-${todayISO()}.csv`);
      toast(`Exported ${filtered.length} expense${filtered.length === 1 ? "" : "s"} to CSV`);
    } catch {
      toast("Export failed. Please try again.", { kind: "error" });
    }
  }

  return (
    <>
      <PageHeader
        title="Expenses"
        subtitle="Search, filter, edit and export your spending."
        actions={
          hasData && (
            <>
              <button onClick={handleExport} className="btn-secondary">
                <Download className="h-4 w-4" aria-hidden /> Export CSV
              </button>
              <button onClick={() => setConfirmClear(true)} className="btn-secondary text-red-600 hover:bg-red-50">
                <Trash className="h-4 w-4" aria-hidden /> Clear all
              </button>
            </>
          )
        }
      />

      {status === "loading" && (
        <div className="space-y-4" aria-busy="true" aria-label="Loading expenses">
          <Skeleton className="h-36" />
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      )}
      {status === "error" && <LoadError />}
      {status === "ready" && expenses.length === 0 && <EmptyState />}

      {hasData && (
        <div className="space-y-4">
          <FilterBar api={filterApi} />
          <div className="flex flex-wrap items-baseline justify-between gap-2 px-1 text-sm" aria-live="polite">
            <p className="text-slate-500">
              Showing <span className="font-medium text-slate-900">{filtered.length}</span> of {expenses.length} expenses
            </p>
            <p className="text-slate-500">
              Total: <span className="text-base font-semibold tabular-nums text-slate-900">{formatCurrency(filteredTotal)}</span>
            </p>
          </div>
          <ExpenseList expenses={filtered} onClearFilters={filterApi.reset} />
        </div>
      )}

      {confirmClear && (
        <ConfirmDialog
          title="Delete all expenses?"
          message={`This permanently removes all ${expenses.length} expenses from this browser. Consider exporting a CSV backup first.`}
          confirmLabel="Delete everything"
          onCancel={() => setConfirmClear(false)}
          onConfirm={() => {
            const backup = expenses;
            clearAll();
            setConfirmClear(false);
            toast("All expenses deleted", {
              kind: "info",
              action: {
                label: "Undo",
                onClick: () => restoreAll(backup),
              },
            });
          }}
        />
      )}
    </>
  );
}

