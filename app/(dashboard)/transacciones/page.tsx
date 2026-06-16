import Link from "next/link";
import { PlusIcon } from "lucide-react";
import type { TransactionType } from "@/lib/generated/prisma/enums";
import type { Prisma } from "@/lib/generated/prisma/client";
import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getExpenseCategories, getIncomeCategories } from "@/lib/data";
import { formatCurrency, formatDate } from "@/lib/format";
import { TRANSACTION_TYPE_LABELS } from "@/lib/constants";
import { PageHeader } from "@/components/dashboard/page-header";
import { UrlFilterSelect } from "@/components/url-filter-select";
import { UrlDateInput } from "@/components/url-date-input";
import { DeleteButton } from "@/components/delete-button";
import { deleteTransaction } from "@/app/actions/transactions";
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

const PAGE_SIZE = 20;

const TIPO_OPTIONS = [
  { value: "INCOME", label: "Ingresos" },
  { value: "EXPENSE", label: "Gastos" },
];

function parseDate(value: string | undefined, endOfDay = false): Date | undefined {
  if (!value) return undefined;
  const d = new Date(`${value}T${endOfDay ? "23:59:59.999" : "00:00:00"}`);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export default async function TransaccionesPage({
  searchParams,
}: {
  searchParams: Promise<{
    tipo?: string;
    categoria?: string;
    desde?: string;
    hasta?: string;
    page?: string;
  }>;
}) {
  const userId = await requireUserId();
  const sp = await searchParams;

  const tipoFilter = TIPO_OPTIONS.some((o) => o.value === sp.tipo)
    ? (sp.tipo as TransactionType)
    : undefined;
  const desde = parseDate(sp.desde);
  const hasta = parseDate(sp.hasta, true);
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Prisma.TransactionWhereInput = {
    userId,
    ...(tipoFilter ? { type: tipoFilter } : {}),
    ...(sp.categoria ? { categoryId: sp.categoria } : {}),
    ...(desde || hasta
      ? { date: { ...(desde ? { gte: desde } : {}), ...(hasta ? { lte: hasta } : {}) } }
      : {}),
  };

  const [transactions, total, incomeCategories, expenseCategories] = await Promise.all([
    prisma.transaction.findMany({
      where,
      orderBy: { date: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.transaction.count({ where }),
    getIncomeCategories(userId),
    getExpenseCategories(userId),
  ]);

  const categoryNames = new Map<string, string>();
  for (const c of incomeCategories) categoryNames.set(c.id, c.name);
  for (const c of expenseCategories) categoryNames.set(c.id, c.name);

  const categoryFilterOptions = [
    ...incomeCategories.map((c) => ({ value: c.id, label: `${c.name} (Ingreso)` })),
    ...expenseCategories.map((c) => ({ value: c.id, label: `${c.name} (Gasto)` })),
  ];

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function hrefForPage(targetPage: number) {
    const params = new URLSearchParams();
    if (sp.tipo) params.set("tipo", sp.tipo);
    if (sp.categoria) params.set("categoria", sp.categoria);
    if (sp.desde) params.set("desde", sp.desde);
    if (sp.hasta) params.set("hasta", sp.hasta);
    params.set("page", String(targetPage));
    return `/transacciones?${params.toString()}`;
  }

  return (
    <div>
      <PageHeader
        title="Transacciones"
        description={`${total} transacción${total === 1 ? "" : "es"} registrada${total === 1 ? "" : "s"}.`}
      >
        <Link href="/transacciones/nueva" className={buttonVariants()}>
          <PlusIcon />
          Nueva transacción
        </Link>
      </PageHeader>

      <div className="mb-4 flex flex-wrap gap-2">
        <UrlFilterSelect
          paramName="tipo"
          placeholder="Tipo"
          allLabel="Todos los tipos"
          options={TIPO_OPTIONS}
        />
        <UrlFilterSelect
          paramName="categoria"
          placeholder="Categoría"
          allLabel="Todas las categorías"
          options={categoryFilterOptions}
        />
        <UrlDateInput paramName="desde" ariaLabel="Desde" />
        <UrlDateInput paramName="hasta" ariaLabel="Hasta" />
      </div>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead className="text-right">Monto</TableHead>
                <TableHead className="w-16 text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                    No hay transacciones que coincidan.
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((tx) => {
                  const isIncome = tx.type === "INCOME";
                  return (
                    <TableRow key={tx.id}>
                      <TableCell className="text-muted-foreground">
                        {formatDate(tx.date)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={isIncome ? "secondary" : "outline"}>
                          {TRANSACTION_TYPE_LABELS[tx.type]}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{tx.name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {categoryNames.get(tx.categoryId) ?? "—"}
                      </TableCell>
                      <TableCell
                        className={`text-right font-medium tabular-nums ${
                          isIncome
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-destructive"
                        }`}
                      >
                        {isIncome ? "+" : "−"}
                        {formatCurrency(tx.amount)}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end">
                          <DeleteButton
                            id={tx.id}
                            action={deleteTransaction}
                            title="Eliminar transacción"
                            description={`¿Eliminar la transacción "${tx.name}"?`}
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

      {totalPages > 1 ? (
        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            Página {page} de {totalPages}
          </span>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link
                href={hrefForPage(page - 1)}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Anterior
              </Link>
            ) : (
              <span className={buttonVariants({ variant: "outline", size: "sm" }) + " pointer-events-none opacity-50"}>
                Anterior
              </span>
            )}
            {page < totalPages ? (
              <Link
                href={hrefForPage(page + 1)}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Siguiente
              </Link>
            ) : (
              <span className={buttonVariants({ variant: "outline", size: "sm" }) + " pointer-events-none opacity-50"}>
                Siguiente
              </span>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
