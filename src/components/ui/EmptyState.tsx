"use client";

import { Plus, Sparkles, Wallet } from "lucide-react";
import { useExpenses } from "@/context/ExpenseContext";
import { useExpenseModal } from "@/context/ExpenseModalContext";
import { useToast } from "@/context/ToastContext";
import { generateSampleExpenses } from "@/lib/sampleData";

export function EmptyState() {
  const { openAdd } = useExpenseModal();
  const { addMany } = useExpenses();
  const { toast } = useToast();
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
        <Wallet className="h-7 w-7" aria-hidden />
      </span>
      <h2 className="mt-5 text-lg font-semibold text-slate-900">Start tracking your spending</h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
        Add your first expense to see summaries and charts here — or load six months of sample data to explore the app.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button onClick={openAdd} className="btn-primary">
          <Plus className="h-4 w-4" aria-hidden /> Add your first expense
        </button>
        <button
          onClick={() => {
            const sample = generateSampleExpenses();
            if (addMany(sample)) toast(`Loaded ${sample.length} sample expenses`);
          }}
          className="btn-secondary"
        >
          <Sparkles className="h-4 w-4" aria-hidden /> Load sample data
        </button>
      </div>
    </div>
  );
}
