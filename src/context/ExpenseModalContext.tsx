"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { Expense } from "@/types/expense";
import { ExpenseModal } from "@/components/expenses/ExpenseModal";

interface ModalApi {
  openAdd: () => void;
  openEdit: (expense: Expense) => void;
}

const ModalContext = createContext<ModalApi | null>(null);

export function ExpenseModalProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; editing: Expense | null; key: number }>({
    open: false,
    editing: null,
    key: 0,
  });

  const openAdd = useCallback(() => setState((s) => ({ open: true, editing: null, key: s.key + 1 })), []);
  const openEdit = useCallback((expense: Expense) => setState((s) => ({ open: true, editing: expense, key: s.key + 1 })), []);
  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);

  return (
    <ModalContext.Provider value={{ openAdd, openEdit }}>
      {children}
      {state.open && <ExpenseModal key={state.key} expense={state.editing} onClose={close} />}
    </ModalContext.Provider>
  );
}

export function useExpenseModal() {
  const ctx = useContext(ModalContext);
  if (!ctx) throw new Error("useExpenseModal must be used within ExpenseModalProvider");
  return ctx;
}
