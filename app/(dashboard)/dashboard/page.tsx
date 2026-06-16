import Link from "next/link";
import {
  TrendingUpIcon,
  TrendingDownIcon,
  WalletIcon,
  CalendarClockIcon,
} from "lucide-react";
import type { Period } from "@/types";
import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getExpenseCategories } from "@/lib/data";
import {
  getPeriodRange,
  getRecentPeriods,
  formatPeriodLabel,
} from "@/lib/period";
import {
  expenseForPeriod,
  expensesByCategory,
  incomeForPeriod,
  upcomingPayments,
} from "@/lib/finance";
import { formatCurrency, formatDate, toNumber } from "@/lib/format";
import { CHART_COLORS, PERIOD_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { PeriodSelector } from "@/components/dashboard/period-selector";
import { ExpenseDonut } from "@/components/dashboard/expense-donut";
import { IncomeExpenseBar } from "@/components/dashboard/income-expense-bar";
import { PaidToggle } from "@/components/expenses/paid-toggle";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

function resolvePeriod(value: string | undefined): Period {
  return value === "BIWEEKLY" || value === "WEEKLY" ? value : "MONTHLY";
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string }>;
}) {
  const userId = await requireUserId();
  const { periodo } = await searchParams;
  const period = resolvePeriod(periodo);
  const now = new Date();
  const range = getPeriodRange(period, now);

  const [incomes, expenses, categories] = await Promise.all([
    prisma.income.findMany({ where: { userId }, include: { deductions: true } }),
    prisma.expense.findMany({ where: { userId } }),
    getExpenseCategories(userId),
  ]);

  const catName = new Map(categories.map((c) => [c.id, c.name]));
  const catColor = new Map(categories.map((c) => [c.id, c.color]));

  // KPIs del período
  const incomeTotal = incomes.reduce((s, i) => s + incomeForPeriod(i, period, range), 0);
  const expenseTotal = expenses.reduce((s, e) => s + expenseForPeriod(e, period, range), 0);
  const balance = incomeTotal - expenseTotal;

  let paidAmount = 0;
  for (const e of expenses) {
    const amount = expenseForPeriod(e, period, range);
    if (amount > 0 && e.isPaid) paidAmount += amount;
  }
  const paidPct = expenseTotal > 0 ? Math.min(100, (paidAmount / expenseTotal) * 100) : 0;

  // Donut: gastos por categoría
  const byCat = expensesByCategory(expenses, period, now);
  const donutData = [...byCat.entries()].map(([id, value], idx) => ({
    name: catName.get(id) ?? "Sin categoría",
    value: round2(value),
    color: catColor.get(id) ?? CHART_COLORS[idx % CHART_COLORS.length],
  }));

  // Bar: últimos 4 períodos
  const recentRanges = getRecentPeriods(period, 4, now);
  const barData = recentRanges.map((r) => ({
    label: formatPeriodLabel(period, r),
    ingresos: round2(incomes.reduce((s, i) => s + incomeForPeriod(i, period, r), 0)),
    gastos: round2(expenses.reduce((s, e) => s + expenseForPeriod(e, period, r), 0)),
  }));

  // Presupuestos (mensual)
  const monthlySpend = expensesByCategory(expenses, "MONTHLY", now);
  const budgets = categories
    .filter((c) => c.budgetLimit != null)
    .map((c) => {
      const limit = toNumber(c.budgetLimit);
      const spent = monthlySpend.get(c.id) ?? 0;
      const pct = limit > 0 ? (spent / limit) * 100 : 0;
      return { id: c.id, name: c.name, color: c.color, spent, limit, pct };
    })
    .sort((a, b) => b.pct - a.pct);

  // Próximos pagos (15 días)
  const upcoming = upcomingPayments(
    expenses.map((e) => ({
      id: e.id,
      name: e.name,
      amount: e.amount,
      type: e.type,
      paymentDay: e.paymentDay,
      dueDate: e.dueDate,
      isPaid: e.isPaid,
      categoryId: e.categoryId,
    })),
    15,
    now,
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description={`Vista ${PERIOD_LABELS[period].toLowerCase()}`}>
        <PeriodSelector />
      </PageHeader>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Ingresos del período"
          value={formatCurrency(incomeTotal)}
          icon={<TrendingUpIcon className="size-4 text-emerald-500" />}
        />
        <KpiCard
          title="Gastos del período"
          value={formatCurrency(expenseTotal)}
          icon={<TrendingDownIcon className="size-4 text-red-500" />}
        />
        <KpiCard
          title="Balance disponible"
          value={formatCurrency(balance)}
          valueClassName={
            balance >= 0
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-destructive"
          }
          icon={<WalletIcon className="size-4 text-primary" />}
        />
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pagados vs. pendientes</CardDescription>
            <CardTitle className="text-lg">
              {formatCurrency(paidAmount)}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                de {formatCurrency(expenseTotal)}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={paidPct} />
            <p className="mt-2 text-xs text-muted-foreground">
              {Math.round(paidPct)}% de los gastos del período pagados
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Gastos por categoría</CardTitle>
            <CardDescription>Distribución del período seleccionado</CardDescription>
          </CardHeader>
          <CardContent>
            <ExpenseDonut data={donutData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ingresos vs. gastos</CardTitle>
            <CardDescription>Últimos 4 períodos</CardDescription>
          </CardHeader>
          <CardContent>
            <IncomeExpenseBar data={barData} />
          </CardContent>
        </Card>
      </div>

      {/* Budgets + Upcoming */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Presupuestos por categoría</CardTitle>
            <CardDescription>Gasto mensual actual vs. límite</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {budgets.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No has definido límites de presupuesto.{" "}
                <Link href="/categorias" className="text-primary underline-offset-4 hover:underline">
                  Configúralos en Categorías.
                </Link>
              </p>
            ) : (
              budgets.map((budget) => {
                const over = budget.pct >= 100;
                const warning = budget.pct >= 80 && !over;
                const barColor = over
                  ? "var(--destructive)"
                  : warning
                    ? "#f59e0b"
                    : budget.color ?? "var(--primary)";
                return (
                  <div key={budget.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{budget.name}</span>
                      <span
                        className={cn(
                          "tabular-nums",
                          over
                            ? "text-destructive"
                            : warning
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-muted-foreground",
                        )}
                      >
                        {formatCurrency(budget.spent)} / {formatCurrency(budget.limit)}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.min(100, budget.pct)}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarClockIcon className="size-4" />
              Próximos pagos
            </CardTitle>
            <CardDescription>Gastos con vencimiento en los próximos 15 días</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {upcoming.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No tienes pagos próximos en los siguientes 15 días.
              </p>
            ) : (
              upcoming.map((payment) => (
                <div
                  key={`${payment.id}-${payment.date.toISOString()}`}
                  className="flex items-center justify-between gap-3 rounded-lg border p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{payment.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {catName.get(payment.categoryId) ?? "—"} · {formatDate(payment.date)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-medium tabular-nums">
                      {formatCurrency(payment.amount)}
                    </span>
                    <PaidToggle id={payment.id} isPaid={payment.isPaid} />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function KpiCard({
  title,
  value,
  icon,
  valueClassName,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  valueClassName?: string;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardDescription>{title}</CardDescription>
          {icon}
        </div>
        <CardTitle className={cn("text-2xl tabular-nums", valueClassName)}>{value}</CardTitle>
      </CardHeader>
    </Card>
  );
}
