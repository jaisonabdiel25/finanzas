import { isGoogleEnabled } from "@/auth";
import { RegisterForm } from "@/components/auth/register-form";

export default function RegisterPage() {
  return <RegisterForm googleEnabled={isGoogleEnabled} />;
}
