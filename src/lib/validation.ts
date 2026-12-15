import { CATEGORIES, type Category, type ExpenseInput } from "@/types/expense";
import { parseISODate, todayISO } from "./dates";
import { parseAmountToCents } from "./format";

export interface ExpenseFormValues {
  amount: string;
  date: string;
  category: Category | "";
  description: string;
}

export type ExpenseFormErrors = Partial<Record<keyof ExpenseFormValues, string>>;

export const MAX_AMOUNT_CENTS = 100_000_000; // $1,000,000
export const MAX_DESCRIPTION = 100;
export const MIN_DATE = "2000-01-01";

export function validateExpense(v: ExpenseFormValues): { errors: ExpenseFormErrors; data?: ExpenseInput } {
  const errors: ExpenseFormErrors = {};

  const cents = parseAmountToCents(v.amount);
  if (!v.amount.trim()) errors.amount = "Enter an amount.";
  else if (cents === null) errors.amount = "Use a number with up to 2 decimal places, e.g. 12.50.";
  else if (cents <= 0) errors.amount = "Amount must be greater than zero.";
  else if (cents > MAX_AMOUNT_CENTS) errors.amount = "Amount can't exceed $1,000,000.";

  if (!v.date) errors.date = "Pick a date.";
  else if (!parseISODate(v.date)) errors.date = "Enter a valid date.";
  else if (v.date > todayISO()) errors.date = "Date can't be in the future.";
  else if (v.date < MIN_DATE) errors.date = "Date must be in the year 2000 or later.";

  if (!v.category || !(CATEGORIES as readonly string[]).includes(v.category)) errors.category = "Choose a category.";

  const desc = v.description.trim();
  if (!desc) errors.description = "Add a short description.";
  else if (desc.length < 2) errors.description = "Description must be at least 2 characters.";
  else if (desc.length > MAX_DESCRIPTION) errors.description = `Keep it under ${MAX_DESCRIPTION} characters.`;

  if (Object.keys(errors).length) return { errors };
  return {
    errors,
    data: { amountCents: cents!, date: v.date, category: v.category as Category, description: desc },
  };
}
