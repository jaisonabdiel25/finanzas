"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { transactionSchema } from "@/lib/validations";
import { fail, fieldErrors, ok } from "@/lib/action-utils";
import type { ActionState } from "@/types";

function parseTransaction(formData: FormData) {
  return transactionSchema.safeParse({
    type: formData.get("type"),
    name: formData.get("name"),
    amount: formData.get("amount"),
    categoryId: formData.get("categoryId"),
    date: formData.get("date"),
    expenseId: formData.get("expenseId"),
    incomeId: formData.get("incomeId"),
    notes: formData.get("notes"),
  });
}

function revalidateTransactions() {
  revalidatePath("/transacciones");
  revalidatePath("/dashboard");
}

export async function createTransaction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await requireUserId();
  const parsed = parseTransaction(formData);
  if (!parsed.success) return fail("Revisa los campos.", fieldErrors(parsed.error));

  const data = parsed.data;

  // La categoría debe pertenecer al usuario y al tipo correcto.
  if (data.type === "INCOME") {
    const category = await prisma.incomeCategory.findFirst({
      where: { id: data.categoryId, userId },
      select: { id: true },
    });
    if (!category) return fail("La categoría seleccionada no es válida.");
  } else {
    const category = await prisma.expenseCategory.findFirst({
      where: { id: data.categoryId, userId },
      select: { id: true },
    });
    if (!category) return fail("La categoría seleccionada no es válida.");
  }

  // Validar vínculos opcionales.
  let incomeId: string | null = null;
  let expenseId: string | null = null;

  if (data.type === "INCOME" && data.incomeId) {
    const income = await prisma.income.findFirst({
      where: { id: data.incomeId, userId },
      select: { id: true },
    });
    if (!income) return fail("El ingreso vinculado no es válido.");
    incomeId = income.id;
  }

  if (data.type === "EXPENSE" && data.expenseId) {
    const expense = await prisma.expense.findFirst({
      where: { id: data.expenseId, userId },
      select: { id: true },
    });
    if (!expense) return fail("El gasto vinculado no es válido.");
    expenseId = expense.id;
  }

  await prisma.transaction.create({
    data: {
      userId,
      type: data.type,
      categoryId: data.categoryId,
      name: data.name,
      amount: data.amount,
      date: data.date,
      notes: data.notes ?? null,
      incomeId,
      expenseId,
    },
  });

  revalidateTransactions();
  return ok("Transacción registrada.");
}

export async function deleteTransaction(id: string): Promise<ActionState> {
  const userId = await requireUserId();
  const res = await prisma.transaction.deleteMany({ where: { id, userId } });
  if (res.count === 0) return fail("Transacción no encontrada.");

  revalidateTransactions();
  return ok("Transacción eliminada.");
}
