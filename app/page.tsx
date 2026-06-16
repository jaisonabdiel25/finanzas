import Link from "next/link";
import { WalletIcon, PieChartIcon, CalendarClockIcon, ShieldCheckIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { getCurrentUser } from "@/lib/session";

const features = [
  {
    icon: WalletIcon,
    title: "Ingresos y gastos",
    description: "Registra entradas y salidas, recurrentes o puntuales, en un solo lugar.",
  },
  {
    icon: PieChartIcon,
    title: "Dashboard claro",
    description: "Balance, presupuestos y gráficas que se recalculan por período.",
  },
  {
    icon: CalendarClockIcon,
    title: "Próximos pagos",
    description: "Anticipa tus pagos de los próximos 15 días y márcalos como pagados.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Privado por diseño",
    description: "Cada usuario ve únicamente su propia información.",
  },
];

export default async function HomePage() {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between p-4 sm:p-6">
        <span className="flex items-center gap-2 font-semibold">
          <WalletIcon className="size-5 text-primary" />
          FinanzasApp
        </span>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user ? (
            <Link href="/dashboard" className={buttonVariants({ size: "lg" })}>
              Ir al dashboard
            </Link>
          ) : (
            <Link href="/login" className={buttonVariants({ variant: "outline", size: "lg" })}>
              Iniciar sesión
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-12 p-6 py-16">
        <section className="flex flex-col items-center gap-6 text-center">
          <span className="rounded-full border bg-muted/40 px-3 py-1 text-xs text-muted-foreground">
            Finanzas personales en USD
          </span>
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
            Toma el control de tu dinero, período a período.
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            Organiza tus ingresos y gastos, define presupuestos por categoría y visualiza tu
            balance disponible en una vista mensual, quincenal o semanal.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/register" className={buttonVariants({ size: "lg" })}>
              Crear cuenta gratis
            </Link>
            <Link href="/login" className={buttonVariants({ variant: "outline", size: "lg" })}>
              Ya tengo cuenta
            </Link>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div key={feature.title} className="rounded-xl border bg-card p-5 text-card-foreground">
              <feature.icon className="size-6 text-primary" />
              <h3 className="mt-3 font-medium">{feature.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="mx-auto w-full max-w-6xl p-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} FinanzasApp
      </footer>
    </div>
  );
}
