import { requireUserId } from "@/lib/session";
import { getExpenseCategories } from "@/lib/data";
import { toNumber } from "@/lib/format";
import { PageHeader } from "@/components/dashboard/page-header";
import { ExpenseForm } from "@/components/expenses/expense-form";

export default async function NuevoGastoPage() {
  const userId = await requireUserId();
  const categories = await getExpenseCategories(userId);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Nuevo gasto" description="Registra un gasto recurrente o puntual." />
      <ExpenseForm
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          budgetLimit: c.budgetLimit != null ? toNumber(c.budgetLimit) : null,
        }))}
      />
    </div>
  );
}
