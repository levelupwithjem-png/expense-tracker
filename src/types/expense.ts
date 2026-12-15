export const CATEGORIES = [
  "Food",
  "Transportation",
  "Entertainment",
  "Shopping",
  "Bills",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Expense {
  id: string;
  /** Local calendar date, YYYY-MM-DD */
  date: string;
  /** Amount in integer cents to avoid floating point errors */
  amountCents: number;
  category: Category;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export type ExpenseInput = Pick<Expense, "date" | "amountCents" | "category" | "description">;

export type SortKey = "date-desc" | "date-asc" | "amount-desc" | "amount-asc";

export interface ExpenseFilters {
  search: string;
  categories: Category[];
  from: string; // YYYY-MM-DD or ""
  to: string; // YYYY-MM-DD or ""
  sort: SortKey;
}
