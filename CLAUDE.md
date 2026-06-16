# FinanzasApp

Aplicación web multiusuario de finanzas personales (ingresos, gastos, presupuestos y
transacciones) en USD. Cada usuario solo ve y gestiona su propia información.

## Stack

- **Next.js 16** (App Router, TypeScript) — Turbopack por defecto.
- **PostgreSQL** + **Prisma 7** (generator `prisma-client`, driver adapter `@prisma/adapter-pg`).
- **Auth.js v5** (Credentials con bcrypt + Google OAuth opcional), sesiones JWT.
- **shadcn/ui** (sobre **Base UI**) + **Tailwind CSS v4**.
- **Recharts** para gráficas. **next-themes** para modo claro/oscuro.
- Gestor de paquetes: **pnpm** (no usar npm ni yarn).

## Comandos

```bash
pnpm dev          # servidor de desarrollo
pnpm build        # build de producción
pnpm start        # servir build de producción
pnpm db:push      # aplica el schema de Prisma a la base de datos
pnpm db:studio    # abre Prisma Studio
pnpm db:seed      # carga datos de demostración (demo@finanzasapp.com / demo1234)
pnpm db:generate  # regenera el cliente de Prisma
```

Postgres local: `docker compose up -d` (expone el puerto host **5436**).

## Convenciones

- **Server Actions** en `app/actions/` para mutaciones (crear/editar/eliminar). Toda acción:
  1. valida la sesión (`requireUserId()` de `lib/session.ts`),
  2. verifica que el recurso pertenece al usuario (`userId` en cada query),
  3. valida la entrada con **Zod** (`lib/validations.ts`),
  4. retorna un `ActionState` (`{ success, message?, errors? }`) y revalida rutas.
- **Tipos** compartidos en `types/`. **Utilidades** en `lib/`:
  - `lib/prisma.ts` — singleton del cliente Prisma con driver adapter.
  - `lib/period.ts` — rangos de período y proyección de montos recurrentes.
  - `lib/finance.ts` — agregaciones del dashboard (totales, por categoría, próximos pagos).
  - `lib/format.ts` — formato de moneda (USD) y fechas.
  - `lib/constants.ts` — etiquetas, opciones de selects y categorías predefinidas.
- El cliente Prisma se genera en `lib/generated/prisma/` (ignorado en git, se regenera con
  `pnpm db:generate` / `postinstall`).
- Formularios: `<form>` nativo + `useActionState` + componentes shadcn (no react-hook-form).

## Notas de versiones (¡importantes!)

- **Next.js 16**: el middleware se llama `proxy.ts` (función `proxy`, runtime Node.js).
  `params` y `searchParams` son **Promesas** (hay que `await`). `next lint` fue eliminado.
- **Prisma 7**: sin motor Rust; la conexión usa un **driver adapter**. La `url` del datasource
  va en `prisma.config.ts` (CLI) y el cliente recibe el adapter en `lib/prisma.ts` (runtime).
- **shadcn/Base UI**: para componer elementos se usa `render={<Componente />}` (no `asChild`).
  El `Select` envía su valor en formularios con la prop `name`.

## Modelo de datos

`User`, `Account`, `Session`, `VerificationToken` (Auth.js) + `IncomeCategory`, `Income`,
`ExpenseCategory`, `Expense`, `Transaction`. Todos con `id` UUID. Ver `prisma/schema.prisma`.

## Variables de entorno

Ver `.env.example`. Mínimas para desarrollo: `DATABASE_URL`, `AUTH_SECRET`.
Google OAuth (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) es opcional: el botón aparece
automáticamente solo si están definidas.
