import Link from "next/link";
import { PlusIcon, PencilIcon, TriangleAlertIcon } from "lucide-react";
import type { ExpenseType } from "@/lib/generated/prisma/enums";
import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getExpenseCategories } from "@/lib/data";
import { formatCurrency, formatDate, toNumber } from "@/lib/format";
import { totalExpenses, expensesByCategory } from "@/lib/finance";
import {
  EXPENSE_TYPE_LABELS,
  EXPENSE_TYPE_OPTIONS,
  FREQUENCY_LABELS,
} from "@/lib/constants";
import { PageHeader } from "@/components/dashboard/page-header";
import { UrlFilterSelect } from "@/components/url-filter-select";
import { DeleteButton } from "@/components/delete-button";
import { PaidToggle } from "@/components/expenses/paid-toggle";
import { deleteExpense } from "@/app/actions/expenses";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const ESTADO_OPTIONS = [
  { value: "pagado", label: "Pagados" },
  { value: "pendiente", label: "Pendientes" },
];

export default async function GastosPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; tipo?: string; estado?: string }>;
}) {
  const userId = await requireUserId();
  const { categoria, tipo, estado } = await searchParams;

  const [allExpenses, categories] = await Promise.all([
    prisma.expense.findMany({
      where: { userId },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
    getExpenseCategories(userId),
  ]);

  const tipoFilter = EXPENSE_TYPE_OPTIONS.some((o) => o.value === tipo)
    ? (tipo as ExpenseType)
    : undefined;
  const estadoFilter =
    estado === "pagado" ? true : estado === "pendiente" ? false : undefined;

  let expenses = allExpenses;
  if (categoria) expenses = expenses.filter((e) => e.categoryId === categoria);
  if (tipoFilter) expenses = expenses.filter((e) => e.type === tipoFilter);
  if (estadoFilter !== undefined)
    expenses = expenses.filter((e) => e.isPaid === estadoFilter);

  const monthlyTotal = totalExpenses(allExpenses, "MONTHLY");

  // Alertas de presupuesto (gasto mensual por categoría vs. límite)
  const monthlySpend = expensesByCategory(allExpenses, "MONTHLY");
  const budgetAlerts = categories
    .filter((c) => c.budgetLimit != null)
    .map((c) => {
      const limit = toNumber(c.budgetLimit);
      const spent = monthlySpend.get(c.id) ?? 0;
      const pct = limit > 0 ? spent / limit : 0;
      return { id: c.id, name: c.name, spent, limit, pct };
    })
    .filter((a) => a.pct >= 0.8)
    .sort((a, b) => b.pct - a.pct);

  return (
    <div>
      <PageHeader
        title="Gastos"
        description={`Total proyectado mensual: ${formatCurrency(monthlyTotal)}`}
      >
        <Link href="/gastos/nuevo" className={buttonVariants()}>
          <PlusIcon />
          Nuevo gasto
        </Link>
      </PageHeader>

      {budgetAlerts.length > 0 ? (
        <Card className="mb-4 border-amber-300 dark:border-amber-900/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <TriangleAlertIcon className="size-4 text-amber-500" />
              Alertas de presupuesto
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {budgetAlerts.map((alert) => {
              const over = alert.pct >= 1;
              return (
                <Badge
                  key={alert.id}
                  variant="outline"
                  className={
                    over
                      ? "border-destructive/40 text-destructive"
                      : "border-amber-400 text-amber-600 dark:text-amber-400"
                  }
                >
                  {alert.name}: {formatCurrency(alert.spent)} / {formatCurrency(alert.limit)} (
                  {Math.round(alert.pct * 100)}%)
                </Badge>
              );
            })}
          </CardContent>
        </Card>
      ) : null}

      <div className="mb-4 flex flex-wrap gap-2">
        <UrlFilterSelect
          paramName="categoria"
          placeholder="Categoría"
          allLabel="Todas las categorías"
          options={categories.map((c) => ({ value: c.id, label: c.name }))}
        />
        <UrlFilterSelect
          paramName="tipo"
          placeholder="Tipo"
          allLabel="Todos los tipos"
          options={EXPENSE_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
        />
        <UrlFilterSelect
          paramName="estado"
          placeholder="Estado"
          allLabel="Todos los estados"
          options={ESTADO_OPTIONS}
        />
      </div>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead className="text-right">Monto</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Frecuencia</TableHead>
                <TableHead>Fecha de pago</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="w-24 text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expenses.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                    No hay gastos que coincidan. Crea tu primer gasto.
                  </TableCell>
                </TableRow>
              ) : (
                expenses.map((expense) => (
                  <TableRow key={expense.id}>
                    <TableCell className="font-medium">{expense.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {expense.category.name}
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {formatCurrency(expense.amount)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={expense.type === "RECURRING" ? "secondary" : "outline"}>
                        {EXPENSE_TYPE_LABELS[expense.type]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {expense.type === "RECURRING" && expense.frequency
                        ? FREQUENCY_LABELS[expense.frequency]
                        : "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {expense.type === "RECURRING"
                        ? expense.paymentDay
                          ? `Día ${expense.paymentDay}`
                          : "—"
                        : formatDate(expense.dueDate)}
                    </TableCell>
                    <TableCell>
                      <PaidToggle id={expense.id} isPaid={expense.isPaid} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/gastos/${expense.id}/editar`}
                          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
                          aria-label="Editar"
                        >
                          <PencilIcon />
                        </Link>
                        <DeleteButton
                          id={expense.id}
                          action={deleteExpense}
                          title="Eliminar gasto"
                          description={`¿Eliminar el gasto "${expense.name}"?`}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
