"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from "react";
import type { Expense, ExpenseInput } from "@/types/expense";
import { loadExpenses, newId, saveExpenses, STORAGE_KEY } from "@/lib/storage";
import { useToast } from "./ToastContext";

type Status = "loading" | "ready" | "error";

interface State {
  status: Status;
  error: string | null;
  expenses: Expense[];
}

type Action =
  | { type: "loaded"; expenses: Expense[] }
  | { type: "load-error"; error: string }
  | { type: "set"; expenses: Expense[] };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "loaded":
      return { status: "ready", error: null, expenses: action.expenses };
    case "load-error":
      return { status: "error", error: action.error, expenses: [] };
    case "set":
      return { ...state, expenses: action.expenses };
  }
}

interface ExpenseApi extends State {
  addExpense: (input: ExpenseInput) => Expense;
  updateExpense: (id: string, input: ExpenseInput) => void;
  deleteExpense: (id: string) => void;
  addMany: (inputs: ExpenseInput[]) => boolean;
  clearAll: () => void;
  restoreAll: (expenses: Expense[]) => void;
  retryLoad: () => void;
}

const ExpenseContext = createContext<ExpenseApi | null>(null);

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { status: "loading", error: null, expenses: [] });
  const { toast } = useToast();
  const expensesRef = useRef(state.expenses);
  expensesRef.current = state.expenses;

  const load = useCallback(() => {
    try {
      dispatch({ type: "loaded", expenses: loadExpenses() });
    } catch (err) {
      dispatch({ type: "load-error", error: err instanceof Error ? err.message : "Could not read saved data." });
    }
  }, []);

  useEffect(() => {
    load();
    // Keep multiple open tabs in sync
    const onStorage = (e: StorageEvent) => e.key === STORAGE_KEY && load();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [load]);

  /** Persist first, then commit to state, so the UI never shows unsaved data. */
  const commit = useCallback(
    (next: Expense[]): boolean => {
      try {
        saveExpenses(next);
        dispatch({ type: "set", expenses: next });
        return true;
      } catch {
        toast("Couldn't save — your browser storage may be full or disabled.", { kind: "error" });
        return false;
      }
    },
    [toast],
  );

  const build = (input: ExpenseInput): Expense => {
    const now = new Date().toISOString();
    return { ...input, description: input.description.trim(), id: newId(), createdAt: now, updatedAt: now };
  };

  const addExpense = useCallback(
    (input: ExpenseInput) => {
      const expense = build(input);
      if (!commit([expense, ...expensesRef.current])) throw new Error("save failed");
      return expense;
    },
    [commit],
  );

  const addMany = useCallback((inputs: ExpenseInput[]) => commit([...inputs.map(build), ...expensesRef.current]), [commit]);

  const updateExpense = useCallback(
    (id: string, input: ExpenseInput) => {
      const next = expensesRef.current.map((e) =>
        e.id === id ? { ...e, ...input, description: input.description.trim(), updatedAt: new Date().toISOString() } : e,
      );
      if (!commit(next)) throw new Error("save failed");
    },
    [commit],
  );

  const deleteExpense = useCallback(
    (id: string) => {
      const prev = expensesRef.current;
      const removed = prev.find((e) => e.id === id);
      if (!removed || !commit(prev.filter((e) => e.id !== id))) return;
      toast(`Deleted “${removed.description}”`, {
        kind: "info",
        action: { label: "Undo", onClick: () => commit([removed, ...expensesRef.current.filter((e) => e.id !== id)]) },
      });
    },
    [commit, toast],
  );

  const clearAll = useCallback(() => {
    commit([]);
  }, [commit]);

  const restoreAll = useCallback((list: Expense[]) => {
    commit(list);
  }, [commit]);

  const value = useMemo<ExpenseApi>(
    () => ({ ...state, addExpense, updateExpense, deleteExpense, addMany, clearAll, restoreAll, retryLoad: load }),
    [state, addExpense, updateExpense, deleteExpense, addMany, clearAll, restoreAll, load],
  );

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
}

export function useExpenses() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) throw new Error("useExpenses must be used within ExpenseProvider");
  return ctx;
}
