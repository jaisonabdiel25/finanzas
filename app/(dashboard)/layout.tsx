import Link from "next/link";
import { WalletIcon } from "lucide-react";
import { requireUser } from "@/lib/session";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { DashboardHeader } from "@/components/dashboard/header";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return (
    <div className="flex min-h-dvh">
      <aside className="hidden w-64 shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground md:flex">
        <Link
          href="/dashboard"
          className="flex h-14 items-center gap-2 border-b px-4 font-semibold"
        >
          <WalletIcon className="size-5 text-primary" />
          FinanzasApp
        </Link>
        <div className="flex-1 overflow-y-auto p-3">
          <SidebarNav />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          user={{
            name: user.name ?? null,
            email: user.email ?? null,
            image: user.image ?? null,
          }}
        />
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
