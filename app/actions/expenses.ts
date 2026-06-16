"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { expenseSchema } from "@/lib/validations";
import { fail, fieldErrors, ok } from "@/lib/action-utils";
import type { ActionState } from "@/types";

function parseExpense(formData: FormData) {
  return expenseSchema.safeParse({
    name: formData.get("name"),
    categoryId: formData.get("categoryId"),
    amount: formData.get("amount"),
    type: formData.get("type"),
    frequency: formData.get("frequency"),
    paymentDay: formData.get("paymentDay"),
    dueDate: formData.get("dueDate"),
    isPaid: formData.get("isPaid"),
    notes: formData.get("notes"),
  });
}

async function ownsCategory(userId: string, categoryId: string) {
  const category = await prisma.expenseCategory.findFirst({
    where: { id: categoryId, userId },
    select: { id: true },
  });
  return Boolean(category);
}

function revalidateExpenses() {
  revalidatePath("/gastos");
  revalidatePath("/dashboard");
}

export async function createExpense(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await requireUserId();
  const parsed = parseExpense(formData);
  if (!parsed.success) return fail("Revisa los campos.", fieldErrors(parsed.error));

  const data = parsed.data;
  if (!(await ownsCategory(userId, data.categoryId))) {
    return fail("La categoría seleccionada no es válida.");
  }

  const isRecurring = data.type === "RECURRING";
  await prisma.expense.create({
    data: {
      userId,
      categoryId: data.categoryId,
      name: data.name,
      amount: data.amount,
      type: data.type,
      frequency: isRecurring ? (data.frequency ?? null) : null,
      paymentDay: isRecurring ? (data.paymentDay ?? null) : null,
      dueDate: isRecurring ? null : (data.dueDate ?? null),
      isPaid: data.isPaid,
      notes: data.notes ?? null,
    },
  });

  revalidateExpenses();
  return ok("Gasto creado correctamente.");
}

export async function updateExpense(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");
  const parsed = parseExpense(formData);
  if (!parsed.success) return fail("Revisa los campos.", fieldErrors(parsed.error));

  const data = parsed.data;
  if (!(await ownsCategory(userId, data.categoryId))) {
    return fail("La categoría seleccionada no es válida.");
  }

  const isRecurring = data.type === "RECURRING";
  const res = await prisma.expense.updateMany({
    where: { id, userId },
    data: {
      categoryId: data.categoryId,
      name: data.name,
      amount: data.amount,
      type: data.type,
      frequency: isRecurring ? (data.frequency ?? null) : null,
      paymentDay: isRecurring ? (data.paymentDay ?? null) : null,
      dueDate: isRecurring ? null : (data.dueDate ?? null),
      isPaid: data.isPaid,
      notes: data.notes ?? null,
    },
  });
  if (res.count === 0) return fail("Gasto no encontrado.");

  revalidateExpenses();
  return ok("Gasto actualizado.");
}

export async function deleteExpense(id: string): Promise<ActionState> {
  const userId = await requireUserId();
  const res = await prisma.expense.deleteMany({ where: { id, userId } });
  if (res.count === 0) return fail("Gasto no encontrado.");

  revalidateExpenses();
  return ok("Gasto eliminado.");
}

/** Marca un gasto como pagado / pendiente para el período actual. */
export async function setExpensePaid(id: string, isPaid: boolean): Promise<ActionState> {
  const userId = await requireUserId();
  const res = await prisma.expense.updateMany({
    where: { id, userId },
    data: { isPaid },
  });
  if (res.count === 0) return fail("Gasto no encontrado.");

  revalidateExpenses();
  return ok(isPaid ? "Gasto marcado como pagado." : "Gasto marcado como pendiente.");
}
