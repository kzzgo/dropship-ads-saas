import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { BRAND_NAME } from "@/lib/brand";

export default function LoginPage() {
  return (
    <AuthShell>
      <h1 className="text-4xl font-semibold tracking-tight">
        Entra en {BRAND_NAME}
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
