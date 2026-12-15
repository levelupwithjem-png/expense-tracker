import type { Category } from "@/types/expense";
import { CATEGORY_META } from "@/lib/categories";

export function CategoryIcon({ category, size = "md" }: { category: Category; size?: "sm" | "md" }) {
  const { icon: Icon, color } = CATEGORY_META[category];
  const box = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  return (
    <span
      className={`flex ${box} shrink-0 items-center justify-center rounded-xl`}
      style={{ backgroundColor: `${color}1f`, color }}
      aria-hidden
    >
      <Icon className={size === "sm" ? "h-4 w-4" : "h-5 w-5"} />
    </span>
  );
}

export function CategoryBadge({ category }: { category: Category }) {
  const { color } = CATEGORY_META[category];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} aria-hidden />
      {category}
    </span>
  );
}
