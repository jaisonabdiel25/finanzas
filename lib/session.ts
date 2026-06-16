import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

/** Usuario de la sesión actual (o null). Memorizado por request. */
export const getCurrentUser = cache(async () => {
  const session = await auth();
  return session?.user ?? null;
});

/** Garantiza una sesión activa; redirige a /login si no la hay. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user?.id) redirect("/login");
  return user;
}

export async function requireUserId(): Promise<string> {
  const user = await requireUser();
  return user.id;
}
