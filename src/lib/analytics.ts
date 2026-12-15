import { CATEGORIES, type Category, type Expense, type ExpenseFilters } from "@/types/expense";
import { addMonths, monthKey, monthKeyOf } from "./dates";

export const sumCents = (list: Expense[]) => list.reduce((s, e) => s + e.amountCents, 0);

export function filterExpenses(expenses: Expense[], f: ExpenseFilters): Expense[] {
  const q = f.search.trim().toLowerCase();
  const out = expenses.filter((e) => {
    if (f.categories.length && !f.categories.includes(e.category)) return false;
    if (f.from && e.date < f.from) return false;
    if (f.to && e.date > f.to) return false;
    if (q && !e.description.toLowerCase().includes(q) && !e.category.toLowerCase().includes(q)) return false;
    return true;
  });
  return sortExpenses(out, f.sort);
}

export function sortExpenses(list: Expense[], sort: ExpenseFilters["sort"]): Expense[] {
  const byDate = (a: Expense, b: Expense) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt);
  const sorted = [...list];
  switch (sort) {
    case "date-asc":
      return sorted.sort(byDate);
    case "amount-desc":
      return sorted.sort((a, b) => b.amountCents - a.amountCents || byDate(b, a));
    case "amount-asc":
      return sorted.sort((a, b) => a.amountCents - b.amountCents || byDate(b, a));
    default:
      return sorted.sort((a, b) => byDate(b, a));
  }
}

export interface CategoryTotal {
  category: Category;
  cents: number;
  count: number;
  share: number; // 0..1
}

export function categoryTotals(list: Expense[]): CategoryTotal[] {
  const total = sumCents(list);
  return CATEGORIES.map((category) => {
    const items = list.filter((e) => e.category === category);
    const cents = sumCents(items);
    return { category, cents, count: items.length, share: total ? cents / total : 0 };
  }).sort((a, b) => b.cents - a.cents);
}

export interface MonthTotal {
  key: string; // YYYY-MM
  cents: number;
  count: number;
}

export function monthlyTotals(list: Expense[], months = 6, now = new Date()): MonthTotal[] {
  const map = new Map<string, { cents: number; count: number }>();
  for (const e of list) {
    const k = monthKey(e.date);
    const m = map.get(k) ?? { cents: 0, count: 0 };
    m.cents += e.amountCents;
    m.count += 1;
    map.set(k, m);
  }
  return Array.from({ length: months }, (_, i) => {
    const key = monthKeyOf(addMonths(now, i - (months - 1)));
    return { key, ...(map.get(key) ?? { cents: 0, count: 0 }) };
  });
}

export interface DashboardStats {
  totalCents: number;
  totalCount: number;
  thisMonthCents: number;
  thisMonthCount: number;
  lastMonthCents: number;
  monthChangePct: number | null;
  avgPerDayCents: number;
  topCategory: CategoryTotal | null;
}

export function dashboardStats(list: Expense[], now = new Date()): DashboardStats {
  const thisKey = monthKeyOf(now);
  const lastKey = monthKeyOf(addMonths(now, -1));
  const thisMonth = list.filter((e) => monthKey(e.date) === thisKey);
  const lastMonth = list.filter((e) => monthKey(e.date) === lastKey);
  const thisMonthCents = sumCents(thisMonth);
  const lastMonthCents = sumCents(lastMonth);
  const top = categoryTotals(thisMonth)[0];
  return {
    totalCents: sumCents(list),
    totalCount: list.length,
    thisMonthCents,
    thisMonthCount: thisMonth.length,
    lastMonthCents,
    monthChangePct: lastMonthCents ? ((thisMonthCents - lastMonthCents) / lastMonthCents) * 100 : null,
    avgPerDayCents: Math.round(thisMonthCents / now.getDate()),
    topCategory: top && top.cents > 0 ? top : null,
  };
}
