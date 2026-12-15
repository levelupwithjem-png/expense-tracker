"use client";

import type { ReactNode } from "react";
import { ToastProvider } from "@/context/ToastContext";
import { ExpenseProvider } from "@/context/ExpenseContext";
import { ExpenseModalProvider } from "@/context/ExpenseModalContext";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <ExpenseProvider>
        <ExpenseModalProvider>{children}</ExpenseModalProvider>
      </ExpenseProvider>
    </ToastProvider>
  );
}
