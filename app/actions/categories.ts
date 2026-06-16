"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { expenseCategorySchema, incomeCategorySchema } from "@/lib/validations";
import { fail, fieldErrors, ok } from "@/lib/action-utils";
import type { ActionState } from "@/types";

function revalidateCategories() {
  revalidatePath("/categorias");
  revalidatePath("/ingresos");
  revalidatePath("/gastos");
  revalidatePath("/dashboard");
}

// ─── Categorías de ingresos ────────────────────────────────────────────────

export async function createIncomeCategory(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await requireUserId();
  const parsed = incomeCategorySchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return fail("Revisa los campos.", fieldErrors(parsed.error));

  try {
    await prisma.incomeCategory.create({ data: { userId, name: parsed.data.name } });
  } catch {
    return fail("Ya existe una categoría de ingresos con ese nombre.");
  }

  revalidateCategories();
  return ok("Categoría de ingresos creada.");
}

export async function updateIncomeCategory(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");
  const parsed = incomeCategorySchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return fail("Revisa los campos.", fieldErrors(parsed.error));

  try {
    const res = await prisma.incomeCategory.updateMany({
      where: { id, userId },
      data: { name: parsed.data.name },
    });
    if (res.count === 0) return fail("Categoría no encontrada.");
  } catch {
    return fail("Ya existe una categoría de ingresos con ese nombre.");
  }

  revalidateCategories();
  return ok("Categoría actualizada.");
}

export async function deleteIncomeCategory(id: string): Promise<ActionState> {
  const userId = await requireUserId();
  const category = await prisma.incomeCategory.findFirst({
    where: { id, userId },
    include: { _count: { select: { incomes: true } } },
  });
  if (!category) return fail("Categoría no encontrada.");
  if (category._count.incomes > 0) {
    return fail("No puedes eliminar una categoría con ingresos asociados.");
  }

  await prisma.incomeCategory.delete({ where: { id } });
  revalidateCategories();
  return ok("Categoría eliminada.");
}

// ─── Categorías de gastos ──────────────────────────────────────────────────

export async function createExpenseCategory(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await requireUserId();
  const parsed = expenseCategorySchema.safeParse({
    name: formData.get("name"),
    budgetLimit: formData.get("budgetLimit"),
    color: formData.get("color"),
  });
  if (!parsed.success) return fail("Revisa los campos.", fieldErrors(parsed.error));

  try {
    await prisma.expenseCategory.create({
      data: {
        userId,
        name: parsed.data.name,
        budgetLimit: parsed.data.budgetLimit ?? null,
        color: parsed.data.color ?? null,
      },
    });
  } catch {
    return fail("Ya existe una categoría de gastos con ese nombre.");
  }

  revalidateCategories();
  return ok("Categoría de gastos creada.");
}

export async function updateExpenseCategory(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");
  const parsed = expenseCategorySchema.safeParse({
    name: formData.get("name"),
    budgetLimit: formData.get("budgetLimit"),
    color: formData.get("color"),
  });
  if (!parsed.success) return fail("Revisa los campos.", fieldErrors(parsed.error));

  try {
    const res = await prisma.expenseCategory.updateMany({
      where: { id, userId },
      data: {
        name: parsed.data.name,
        budgetLimit: parsed.data.budgetLimit ?? null,
        color: parsed.data.color ?? null,
      },
    });
    if (res.count === 0) return fail("Categoría no encontrada.");
  } catch {
    return fail("Ya existe una categoría de gastos con ese nombre.");
  }

  revalidateCategories();
  return ok("Categoría actualizada.");
}

export async function deleteExpenseCategory(id: string): Promise<ActionState> {
  const userId = await requireUserId();
  const category = await prisma.expenseCategory.findFirst({
    where: { id, userId },
    include: { _count: { select: { expenses: true } } },
  });
  if (!category) return fail("Categoría no encontrada.");
  if (category._count.expenses > 0) {
    return fail("No puedes eliminar una categoría con gastos asociados.");
  }

  await prisma.expenseCategory.delete({ where: { id } });
  revalidateCategories();
  return ok("Categoría eliminada.");
}
