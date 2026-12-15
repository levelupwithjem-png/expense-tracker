import { CalendarDays, Gauge, TrendingDown, TrendingUp, Trophy, Wallet } from "lucide-react";
import type { DashboardStats } from "@/lib/analytics";
import { CATEGORY_META } from "@/lib/categories";
import { formatCurrency, formatPercent } from "@/lib/format";

export function SummaryCards({ stats, monthLabel }: { stats: DashboardStats; monthLabel: string }) {
  const change = stats.monthChangePct;
  const up = change !== null && change > 0;
  const TopIcon = stats.topCategory ? CATEGORY_META[stats.topCategory.category].icon : Trophy;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        icon={<Wallet className="h-5 w-5" />}
        label="Total spending"
        value={formatCurrency(stats.totalCents)}
        footer={`${stats.totalCount.toLocaleString()} expense${stats.totalCount === 1 ? "" : "s"} recorded`}
      />
      <StatCard
        icon={<CalendarDays className="h-5 w-5" />}
        label={`Spent in ${monthLabel}`}
        value={formatCurrency(stats.thisMonthCents)}
        footer={
          change === null ? (
            "No spending last month to compare"
          ) : (
            <span className="inline-flex items-center gap-1">
              <span
                className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-semibold ${
                  up ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {up ? <TrendingUp className="h-3.5 w-3.5" aria-hidden /> : <TrendingDown className="h-3.5 w-3.5" aria-hidden />}
                {up ? "+" : change < 0 ? "−" : ""}
                {formatPercent(Math.abs(change))}
              </span>
              vs last month so far
            </span>
          )
        }
      />
      <StatCard
        icon={<Gauge className="h-5 w-5" />}
        label="Daily average"
        value={formatCurrency(stats.avgPerDayCents)}
        footer={`Across ${stats.thisMonthCount} expense${stats.thisMonthCount === 1 ? "" : "s"} this month`}
      />
      <StatCard
        icon={<TopIcon className="h-5 w-5" />}
        iconColor={stats.topCategory ? CATEGORY_META[stats.topCategory.category].color : undefined}
        label="Top category this month"
        value={stats.topCategory?.category ?? "—"}
        footer={
          stats.topCategory
            ? `${formatCurrency(stats.topCategory.cents)} · ${formatPercent(stats.topCategory.share * 100)} of month`
            : "No spending yet this month"
        }
      />
    </div>
  );
}

function StatCard({
  icon,
  iconColor,
  label,
  value,
  footer,
}: {
  icon: React.ReactNode;
  iconColor?: string;
  label: string;
  value: string;
  footer: React.ReactNode;
}) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"
          style={iconColor ? { backgroundColor: `${iconColor}1f`, color: iconColor } : undefined}
          aria-hidden
        >
          {icon}
        </span>
      </div>
      <p className="mt-3 truncate text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">{value}</p>
      <div className="mt-2 text-xs text-slate-500">{footer}</div>
    </div>
  );
}
