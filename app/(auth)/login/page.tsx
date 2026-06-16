import { isGoogleEnabled } from "@/auth";
import { LoginForm } from "@/components/auth/login-form";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string }>;
}) {
  const { registered } = await searchParams;

  return (
    <div className="space-y-4">
      {registered ? (
        <Alert>
          <AlertDescription>
            ¡Cuenta creada! Ya puedes iniciar sesión con tu correo y contraseña.
          </AlertDescription>
        </Alert>
      ) : null}
      <LoginForm googleEnabled={isGoogleEnabled} />
    </div>
  );
}
