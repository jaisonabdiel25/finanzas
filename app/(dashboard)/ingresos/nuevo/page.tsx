import { requireUserId } from "@/lib/session";
import { getIncomeCategories } from "@/lib/data";
import { PageHeader } from "@/components/dashboard/page-header";
import { IncomeForm } from "@/components/incomes/income-form";

export default async function NuevoIngresoPage() {
  const userId = await requireUserId();
  const categories = await getIncomeCategories(userId);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Nuevo ingreso"
        description="Registra un ingreso recurrente o puntual."
      />
      <IncomeForm categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
    </div>
  );
}
