"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { prisma } from "@/lib/prisma";
import { signIn, signOut } from "@/auth";
import { registerSchema } from "@/lib/validations";
import { createDefaultCategories } from "@/lib/defaults";
import { fail, fieldErrors } from "@/lib/action-utils";
import type { ActionState } from "@/types";

/** Registra un usuario nuevo con email + contraseña y crea sus categorías base. */
export async function registerUser(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return fail("Revisa los campos del formulario.", fieldErrors(parsed.error));
  }

  const { name, password } = parsed.data;
  const email = parsed.data.email.toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return fail("Ya existe una cuenta con ese correo electrónico.");
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, hashedPassword },
  });
  await createDefaultCategories(user.id);

  redirect("/login?registered=1");
}

/** Inicia sesión con credenciales (email + contraseña). */
export async function authenticate(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await signIn("credentials", {
      email: String(formData.get("email") ?? "").toLowerCase(),
      password: formData.get("password"),
      redirectTo: "/dashboard",
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      return fail("Correo o contraseña incorrectos.");
    }
    // `signIn` lanza un redirect en caso de éxito: hay que re-lanzarlo.
    throw error;
  }
}

/** Inicia sesión con Google (solo si está configurado). */
export async function signInWithGoogle() {
  await signIn("google", { redirectTo: "/dashboard" });
}

/** Cierra la sesión actual. */
export async function logout() {
  await signOut({ redirectTo: "/login" });
}
