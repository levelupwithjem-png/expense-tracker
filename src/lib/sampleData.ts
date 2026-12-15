import type { Category, ExpenseInput } from "@/types/expense";
import { toISODate } from "./dates";

const TEMPLATES: [Category, string, number, number][] = [
  // category, description, min $, max $
  ["Food", "Groceries", 35, 140],
  ["Food", "Lunch with coworkers", 12, 30],
  ["Food", "Coffee", 4, 8],
  ["Food", "Dinner out", 30, 95],
  ["Transportation", "Gas", 35, 70],
  ["Transportation", "Rideshare", 12, 40],
  ["Transportation", "Transit pass", 25, 25],
  ["Entertainment", "Movie tickets", 18, 36],
  ["Entertainment", "Streaming subscription", 15, 15],
  ["Entertainment", "Concert", 60, 150],
  ["Shopping", "Clothing", 25, 120],
  ["Shopping", "Household supplies", 15, 60],
  ["Shopping", "Electronics accessory", 20, 90],
  ["Bills", "Electricity bill", 70, 130],
  ["Bills", "Internet", 65, 65],
  ["Bills", "Phone plan", 45, 45],
  ["Other", "Gift", 20, 80],
  ["Other", "Haircut", 25, 45],
];

/** Generates ~6 months of realistic demo data, deterministic per call order. */
export function generateSampleExpenses(): ExpenseInput[] {
  let seed = 42;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const today = new Date();
  const out: ExpenseInput[] = [];
  for (let daysBack = 0; daysBack < 180; daysBack++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysBack);
    if (d.getDate() === 1) out.push({ date: toISODate(d), category: "Bills", description: "Rent", amountCents: 145000 });
    const n = rand() < 0.35 ? 0 : rand() < 0.7 ? 1 : 2;
    for (let i = 0; i < n; i++) {
      const [category, description, min, max] = TEMPLATES[Math.floor(rand() * TEMPLATES.length)];
      const amountCents = Math.round((min + rand() * (max - min)) * 100);
      out.push({ date: toISODate(d), category, description, amountCents });
    }
  }
  return out;
}
