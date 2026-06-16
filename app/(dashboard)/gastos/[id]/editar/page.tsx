import { notFound } from "next/navigation";
import { requireUserId } from "@/lib/session";
import { getExpense, getExpenseCategories } from "@/lib/data";
import { toDateInputValue, toNumber } from "@/lib/format";
import { PageHeader } from "@/components/dashboard/page-header";
import { ExpenseForm } from "@/components/expenses/expense-form";

export default async function EditarGastoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = await requireUserId();
  const [expense, categories] = await Promise.all([
    getExpense(userId, id),
    getExpenseCategories(userId),
  ]);

  if (!expense) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Editar gasto" description="Actualiza los datos de tu gasto." />
      <ExpenseForm
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          budgetLimit: c.budgetLimit != null ? toNumber(c.budgetLimit) : null,
        }))}
        initial={{
          id: expense.id,
          name: expense.name,
          categoryId: expense.categoryId,
          amount: toNumber(expense.amount),
          type: expense.type,
          frequency: expense.frequency ?? "",
          paymentDay: expense.paymentDay != null ? String(expense.paymentDay) : "",
          dueDate: toDateInputValue(expense.dueDate),
          isPaid: expense.isPaid,
          notes: expense.notes ?? "",
        }}
      />
    </div>
  );
}
