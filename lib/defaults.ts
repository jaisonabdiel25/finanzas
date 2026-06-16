import { prisma } from "@/lib/prisma";
import { DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES } from "@/lib/constants";

/** Crea las categorías predefinidas de ingresos y gastos para un usuario nuevo. */
export async function createDefaultCategories(userId: string) {
  await prisma.incomeCategory.createMany({
    data: DEFAULT_INCOME_CATEGORIES.map((name) => ({ userId, name })),
    skipDuplicates: true,
  });

  await prisma.expenseCategory.createMany({
    data: DEFAULT_EXPENSE_CATEGORIES.map((c) => ({
      userId,
      name: c.name,
      color: c.color,
    })),
    skipDuplicates: true,
  });
}
