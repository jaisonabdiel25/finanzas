"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { changePasswordSchema, updateProfileSchema } from "@/lib/validations";
import { fail, fieldErrors, ok } from "@/lib/action-utils";
import type { ActionState } from "@/types";

export async function updateProfile(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await requireUserId();
  const parsed = updateProfileSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return fail("Revisa los campos.", fieldErrors(parsed.error));

  await prisma.user.update({
    where: { id: userId },
    data: { name: parsed.data.name },
  });

  revalidatePath("/perfil");
  revalidatePath("/dashboard");
  return ok("Perfil actualizado.");
}

export async function changePassword(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await requireUserId();
  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
  });
  if (!parsed.success) return fail("Revisa los campos.", fieldErrors(parsed.error));

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.hashedPassword) {
    return fail("Tu cuenta no usa contraseña (inicio con Google).");
  }

  const valid = await bcrypt.compare(parsed.data.currentPassword, user.hashedPassword);
  if (!valid) return fail("La contraseña actual es incorrecta.");

  const hashedPassword = await bcrypt.hash(parsed.data.newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { hashedPassword },
  });

  return ok("Contraseña actualizada.");
}
