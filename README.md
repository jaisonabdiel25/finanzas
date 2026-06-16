# FinanzasApp

Gestión de finanzas personales multiusuario (ingresos, gastos, presupuestos y transacciones)
en USD. Construida con Next.js 16, Prisma 7, Auth.js v5, shadcn/ui y Recharts.

## Requisitos

- Node.js 20.9+
- pnpm
- Docker (para Postgres local) o una base de datos PostgreSQL

## Puesta en marcha

```bash
# 1. Instalar dependencias
pnpm install

# 2. Levantar PostgreSQL (Docker) — expone el puerto host 5436
docker compose up -d

# 3. Configurar variables de entorno
cp .env.example .env
#   - Define AUTH_SECRET (y NEXTAUTH_SECRET). Genera uno con:
#     node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# 4. Crear el esquema en la base de datos
pnpm db:push

# 5. (Opcional) Cargar datos de demostración
pnpm db:seed

# 6. Iniciar
pnpm dev
```

Abre http://localhost:3000

### Usuario de demostración

Tras `pnpm db:seed`:

- **Email:** `demo@finanzasapp.com`
- **Contraseña:** `demo1234`

## Google OAuth (opcional)

Define `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` en `.env`. El botón "Continuar con
Google" aparece automáticamente cuando ambas variables están presentes. Configura la URI de
redirección `http://localhost:3000/api/auth/callback/google` en Google Cloud Console.

## Despliegue (Railway)

1. Crea un servicio PostgreSQL en Railway y usa su `DATABASE_URL`.
2. Define las variables de entorno (`DATABASE_URL`, `AUTH_SECRET`, `NEXTAUTH_SECRET`,
   `AUTH_URL`/`NEXTAUTH_URL` con la URL pública, y opcionalmente las de Google).
3. El `postinstall` ejecuta `prisma generate`. Aplica el esquema con `pnpm db:push`
   (o configura migraciones).
4. Build: `pnpm build` · Start: `pnpm start`.

Consulta `CLAUDE.md` para convenciones y notas técnicas del proyecto.
