import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/dashboard/page-header";
import { ProfileForm } from "@/components/profile/profile-form";
import { PasswordForm } from "@/components/profile/password-form";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";

export default async function PerfilPage() {
  const sessionUser = await requireUser();
  const user = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    include: { accounts: { select: { provider: true } } },
  });

  if (!user) notFound();

  const hasPassword = Boolean(user.hashedPassword);
  const isOAuth = user.accounts.length > 0;
  const initial = (user.name ?? user.email ?? "U").charAt(0).toUpperCase();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Perfil" description="Gestiona tu cuenta y seguridad." />

      <Card>
        <CardContent className="flex items-center gap-4 pt-6">
          <Avatar size="lg">
            {user.image ? <AvatarImage src={user.image} alt={user.name ?? ""} /> : null}
            <AvatarFallback className="text-lg">{initial}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold">{user.name ?? "Usuario"}</p>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            {isOAuth ? (
              <p className="text-xs text-muted-foreground">Cuenta vinculada con Google</p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <ProfileForm
        name={user.name ?? ""}
        email={user.email}
        emailEditable={hasPassword && !isOAuth}
      />

      {hasPassword ? <PasswordForm /> : null}
    </div>
  );
}
