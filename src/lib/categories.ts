import {
  Car,
  Clapperboard,
  MoreHorizontal,
  Receipt,
  ShoppingBag,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "@/types/expense";

export interface CategoryMeta {
  color: string;
  icon: LucideIcon;
}

// Fixed categorical order (CVD-validated palette). Color follows the category, never its rank.
export const CATEGORY_META: Record<Category, CategoryMeta> = {
  Food: { color: "#257de0", icon: UtensilsCrossed },
  Transportation: { color: "#f47230", icon: Car },
  Entertainment: { color: "#00b894", icon: Clapperboard },
  Shopping: { color: "#f2a600", icon: ShoppingBag },
  Bills: { color: "#ee7fac", icon: Receipt },
  Other: { color: "#008a17", icon: MoreHorizontal },
};
