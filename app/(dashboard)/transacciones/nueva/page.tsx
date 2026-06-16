import { requireUserId } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getExpenseCategories, getIncomeCategories } from "@/lib/data";
import { PageHeader } from "@/components/dashboard/page-header";
import { TransactionForm } from "@/components/transactions/transaction-form";

export default async function NuevaTransaccionPage() {
  const userId = await requireUserId();
  const [incomeCategories, expenseCategories, incomes, expenses] = await Promise.all([
    getIncomeCategories(userId),
    getExpenseCategories(userId),
    prisma.income.findMany({
      where: { userId },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.expense.findMany({
      where: { userId },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Nueva transacción"
        description="Registra un ingreso o gasto que ya ocurrió."
      />
      <TransactionForm
        incomeCategories={incomeCategories.map((c) => ({ id: c.id, name: c.name }))}
        expenseCategories={expenseCategories.map((c) => ({ id: c.id, name: c.name }))}
        incomes={incomes}
        expenses={expenses}
      />
    </div>
  );
}
