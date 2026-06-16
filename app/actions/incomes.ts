"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { incomeSchema } from "@/lib/validations";
import { fail, fieldErrors, ok } from "@/lib/action-utils";
import type { ActionState } from "@/types";

function parseIncome(formData: FormData) {
  return incomeSchema.safeParse({
    name: formData.get("name"),
    categoryId: formData.get("categoryId"),
    amount: formData.get("amount"),
    frequency: formData.get("frequency"),
    isRecurring: formData.get("isRecurring"),
    receivedAt: formData.get("receivedAt"),
    notes: formData.get("notes"),
    deductions: formData.get("deductions"),
  });
}

async function ownsCategory(userId: string, categoryId: string) {
  const category = await prisma.incomeCategory.findFirst({
    where: { id: categoryId, userId },
    select: { id: true },
  });
  return Boolean(category);
}

function revalidateIncomes() {
  revalidatePath("/ingresos");
  revalidatePath("/dashboard");
}

export async function createIncome(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await requireUserId();
  const parsed = parseIncome(formData);
  if (!parsed.success) return fail("Revisa los campos.", fieldErrors(parsed.error));

  const data = parsed.data;
  if (!(await ownsCategory(userId, data.categoryId))) {
    return fail("La categoría seleccionada no es válida.");
  }

  await prisma.income.create({
    data: {
      userId,
      categoryId: data.categoryId,
      name: data.name,
      amount: data.amount,
      frequency: data.frequency,
      isRecurring: data.isRecurring,
      receivedAt: data.receivedAt ?? null,
      notes: data.notes ?? null,
      deductions: {
        create: data.deductions.map((d) => ({
          name: d.name,
          type: d.type,
          value: d.value,
        })),
      },
    },
  });

  revalidateIncomes();
  return ok("Ingreso creado correctamente.");
}

export async function updateIncome(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");
  const parsed = parseIncome(formData);
  if (!parsed.success) return fail("Revisa los campos.", fieldErrors(parsed.error));

  const data = parsed.data;
  if (!(await ownsCategory(userId, data.categoryId))) {
    return fail("La categoría seleccionada no es válida.");
  }

  // Verificar pertenencia antes de tocar el ingreso o sus deducciones.
  const owned = await prisma.income.findFirst({
    where: { id, userId },
    select: { id: true },
  });
  if (!owned) return fail("Ingreso no encontrado.");

  // Reemplazo total de deducciones (replace-all) de forma atómica.
  await prisma.$transaction([
    prisma.income.update({
      where: { id },
      data: {
        categoryId: data.categoryId,
        name: data.name,
        amount: data.amount,
        frequency: data.frequency,
        isRecurring: data.isRecurring,
        receivedAt: data.receivedAt ?? null,
        notes: data.notes ?? null,
      },
    }),
    prisma.incomeDeduction.deleteMany({ where: { incomeId: id } }),
    prisma.incomeDeduction.createMany({
      data: data.deductions.map((d) => ({
        incomeId: id,
        name: d.name,
        type: d.type,
        value: d.value,
      })),
    }),
  ]);

  revalidateIncomes();
  return ok("Ingreso actualizado.");
}

export async function deleteIncome(id: string): Promise<ActionState> {
  const userId = await requireUserId();
  const res = await prisma.income.deleteMany({ where: { id, userId } });
  if (res.count === 0) return fail("Ingreso no encontrado.");

  revalidateIncomes();
  return ok("Ingreso eliminado.");
}
