import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <AuthShell>
      <h1 className="text-4xl font-semibold tracking-tight">
        Entra en AdRadar
      </h1>
      <p className="mt-2 mb-8 text-base text-muted-foreground">
        Te enviamos un enlace por email o entra con Google. Sin contraseña.
      </p>
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
