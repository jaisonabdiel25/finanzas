import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

// Next.js 16: el antiguo `middleware` ahora se llama `proxy` (runtime Node.js).
const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  matcher: [
    // Todas las rutas excepto API, estáticos de Next y archivos con extensión
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
