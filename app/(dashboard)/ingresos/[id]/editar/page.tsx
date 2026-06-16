import { notFound } from "next/navigation";
import { requireUserId } from "@/lib/session";
import { getIncome, getIncomeCategories } from "@/lib/data";
import { toDateInputValue, toNumber } from "@/lib/format";
import { PageHeader } from "@/components/dashboard/page-header";
import { IncomeForm } from "@/components/incomes/income-form";

export default async function EditarIngresoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = await requireUserId();
  const [income, categories] = await Promise.all([
    getIncome(userId, id),
    getIncomeCategories(userId),
  ]);

  if (!income) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Editar ingreso" description="Actualiza los datos de tu ingreso." />
      <IncomeForm
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        initial={{
          id: income.id,
          name: income.name,
          categoryId: income.categoryId,
          amount: toNumber(income.amount),
          frequency: income.frequency,
          isRecurring: income.isRecurring,
          receivedAt: toDateInputValue(income.receivedAt),
          notes: income.notes ?? "",
          deductions: income.deductions.map((d) => ({
            name: d.name,
            type: d.type,
            value: toNumber(d.value),
          })),
        }}
      />
    </div>
  );
}
