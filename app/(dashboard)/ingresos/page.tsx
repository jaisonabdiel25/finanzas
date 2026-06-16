import Link from "next/link";
import { PlusIcon, PencilIcon } from "lucide-react";
import type { Frequency } from "@/lib/generated/prisma/enums";
import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getIncomeCategories } from "@/lib/data";
import { formatCurrency, formatDate, toNumber } from "@/lib/format";
import { deductionsTotal, netIncomeAmount } from "@/lib/finance";
import { projectRecurring } from "@/lib/period";
import { FREQUENCY_LABELS, FREQUENCY_OPTIONS } from "@/lib/constants";
import { PageHeader } from "@/components/dashboard/page-header";
import { UrlFilterSelect } from "@/components/url-filter-select";
import { DeleteButton } from "@/components/delete-button";
import { deleteIncome } from "@/app/actions/incomes";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function IngresosPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; frecuencia?: string }>;
}) {
  const userId = await requireUserId();
  const { categoria, frecuencia } = await searchParams;

  const freqFilter = FREQUENCY_OPTIONS.some((o) => o.value === frecuencia)
    ? (frecuencia as Frequency)
    : undefined;

  const [incomes, categories] = await Promise.all([
    prisma.income.findMany({
      where: {
        userId,
        ...(categoria ? { categoryId: categoria } : {}),
        ...(freqFilter ? { frequency: freqFilter } : {}),
      },
      include: { category: true, deductions: true },
      orderBy: { createdAt: "desc" },
    }),
    getIncomeCategories(userId),
  ]);

  const monthlyTotal = incomes.reduce(
    (sum, income) =>
      sum + projectRecurring(netIncomeAmount(income), income.frequency, "MONTHLY"),
    0,
  );

  return (
    <div>
      <PageHeader
        title="Ingresos"
        description={`Total proyectado mensual: ${formatCurrency(monthlyTotal)}`}
      >
        <Link href="/ingresos/nuevo" className={buttonVariants()}>
          <PlusIcon />
          Nuevo ingreso
        </Link>
      </PageHeader>

      <div className="mb-4 flex flex-wrap gap-2">
        <UrlFilterSelect
          paramName="categoria"
          placeholder="Categoría"
          allLabel="Todas las categorías"
          options={categories.map((c) => ({ value: c.id, label: c.name }))}
        />
        <UrlFilterSelect
          paramName="frecuencia"
          placeholder="Frecuencia"
          allLabel="Todas las frecuencias"
          options={FREQUENCY_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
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
                <TableHead className="text-right">Neto</TableHead>
                <TableHead>Frecuencia</TableHead>
                <TableHead>Día de cobro</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="w-24 text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {incomes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                    No hay ingresos que coincidan. Crea tu primer ingreso.
                  </TableCell>
                </TableRow>
              ) : (
                incomes.map((income) => {
                  const hasDeductions = income.deductions.length > 0;
                  const net = netIncomeAmount(income);
                  return (
                  <TableRow key={income.id}>
                    <TableCell className="font-medium">{income.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {income.category.name}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground">
                      {formatCurrency(income.amount)}
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(net)}
                      {hasDeductions ? (
                        <span className="block text-xs font-normal text-muted-foreground">
                          −{formatCurrency(deductionsTotal(toNumber(income.amount), income.deductions))}
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell>{FREQUENCY_LABELS[income.frequency]}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(income.receivedAt)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={income.isRecurring ? "secondary" : "outline"}>
                        {income.isRecurring ? "Recurrente" : "Puntual"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/ingresos/${income.id}/editar`}
                          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
                          aria-label="Editar"
                        >
                          <PencilIcon />
                        </Link>
                        <DeleteButton
                          id={income.id}
                          action={deleteIncome}
                          title="Eliminar ingreso"
                          description={`¿Eliminar el ingreso "${income.name}"?`}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
