import type { NextAuthConfig } from "next-auth";

const PUBLIC_PATHS = ["/", "/login", "/register"];

/**
 * Configuración base de Auth.js, sin dependencias de Node (Prisma/bcrypt).
 * Se usa tanto en `proxy.ts` (protección de rutas) como en `auth.ts`.
 */
export const authConfig = {
  trustHost: true,
  pages: { signIn: "/login" },
  providers: [],
  session: { strategy: "jwt" },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = Boolean(auth?.user);
      const path = nextUrl.pathname;

      // Usuarios autenticados no deberían ver login/registro
      if (isLoggedIn && (path === "/login" || path === "/register")) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }

      if (PUBLIC_PATHS.includes(path)) return true;

      // Resto de rutas: requieren sesión (Auth.js redirige a /login si retorna false)
      return isLoggedIn;
    },
    jwt({ token, user }) {
      if (user?.id) token.id = user.id;
      return token;
    },
    session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
