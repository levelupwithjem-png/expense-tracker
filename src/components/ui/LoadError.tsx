"use client";

import { AlertCircle } from "lucide-react";
import { useExpenses } from "@/context/ExpenseContext";
import { useToast } from "@/context/ToastContext";

export function LoadError() {
  const { error, retryLoad, clearAll } = useExpenses();
  const { toast } = useToast();
  return (
    <div className="card mx-auto max-w-lg p-8 text-center">
      <AlertCircle className="mx-auto h-10 w-10 text-red-500" aria-hidden />
      <h2 className="mt-4 text-lg font-semibold text-slate-900">We couldn&apos;t load your expenses</h2>
      <p className="mt-2 text-sm text-slate-500">{error}</p>
      <div className="mt-6 flex justify-center gap-2">
        <button className="btn-secondary" onClick={retryLoad}>
          Try again
        </button>
        <button
          className="btn-danger"
          onClick={() => {
            if (window.confirm("This permanently erases the unreadable saved data. Continue?")) {
              clearAll();
              retryLoad();
              toast("Storage reset");
            }
          }}
        >
          Reset storage
        </button>
      </div>
    </div>
  );
}
