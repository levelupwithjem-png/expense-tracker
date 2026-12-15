"use client";

import type { Expense } from "@/types/expense";
import { useExpenses } from "@/context/ExpenseContext";
import { useToast } from "@/context/ToastContext";
import { formatCurrency } from "@/lib/format";
import { Modal } from "@/components/ui/Modal";
import { ExpenseForm } from "./ExpenseForm";

export function ExpenseModal({ expense, onClose }: { expense: Expense | null; onClose: () => void }) {
  const { addExpense, updateExpense } = useExpenses();
  const { toast } = useToast();

  return (
    <Modal
      title={expense ? "Edit expense" : "Add expense"}
      description={expense ? "Update the details of this expense." : "Record a new purchase or bill."}
      onClose={onClose}
    >
      <ExpenseForm
        initial={expense}
        onCancel={onClose}
        onSubmit={(data) => {
          if (expense) {
            updateExpense(expense.id, data);
            toast("Expense updated");
          } else {
            addExpense(data);
            toast(`Added ${formatCurrency(data.amountCents)} for ${data.description}`);
          }
          onClose();
        }}
      />
    </Modal>
  );
}
