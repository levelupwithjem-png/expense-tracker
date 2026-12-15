"use client";

import { useMemo } from "react";
import { Download, Plus } from "lucide-react";
import { useExpenses } from "@/context/ExpenseContext";
import { useExpenseModal } from "@/context/ExpenseModalContext";
import { dashboardStats, monthlyTotals, sortExpenses } from "@/lib/analytics";
import { downloadCSV, expensesToCSV } from "@/lib/csv";
import { todayISO } from "@/lib/dates";
import { PageHeader } from "@/components/layout/PageHeader";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { MonthlyChart } from "@/components/dashboard/MonthlyChart";
import { CategoryBreakdown } from "@/components/dashboard/CategoryBreakdown";
import { RecentExpenses } from "@/components/dashboard/RecentExpenses";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadError } from "@/components/ui/LoadError";
import { Skeleton } from "@/components/ui/Skeleton";

export default function DashboardPage() {
  const { expenses, status } = useExpenses();
  const { openAdd } = useExpenseModal();

  const now = new Date();
  const monthLabel = now.toLocaleDateString("en-US", { month: "long" });
  const stats = useMemo(() => dashboardStats(expenses), [expenses]);
  const monthly = useMemo(() => monthlyTotals(expenses, 6), [expenses]);
  const recent = useMemo(() => sortExpenses(expenses, "date-desc").slice(0, 6), [expenses]);

  const handleExport = () => {
    downloadCSV(expensesToCSV(sortExpenses(expenses, "date-desc")), `expenses-${todayISO()}.csv`);
  };

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        actions={
          status === "ready" &&
          expenses.length > 0 && (
            <>
              <button onClick={handleExport} className="btn-secondary">
                <Download className="h-4 w-4" aria-hidden /> Export Data
              </button>
              <button onClick={openAdd} className="btn-primary hidden sm:inline-flex lg:hidden">
                <Plus className="h-4 w-4" aria-hidden /> Add expense
              </button>
            </>
          )
        }
      />

      {status === "loading" && <DashboardSkeleton />}
      {status === "error" && <LoadError />}
      {status === "ready" && expenses.length === 0 && <EmptyState />}
      {status === "ready" && expenses.length > 0 && (
        <div className="space-y-6">
          <SummaryCards stats={stats} monthLabel={monthLabel} />
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <MonthlyChart data={monthly} />
            </div>
            <div className="lg:col-span-2">
              <CategoryBreakdown expenses={expenses} />
            </div>
          </div>
          <RecentExpenses expenses={recent} />
        </div>
      )}
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card space-y-3 p-5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-3 w-40" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <Skeleton className="h-80 lg:col-span-3" />
        <Skeleton className="h-80 lg:col-span-2" />
      </div>
    </div>
  );
}
