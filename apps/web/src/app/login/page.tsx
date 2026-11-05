import { Suspense } from "react";
import { Logo } from "@/components/layout/logo";
import { LoginForm } from "@/components/auth/login-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="mb-8">
        <Logo href="/login" />
      </div>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Entrar en AdRadar</CardTitle>
          <CardDescription>
            Te enviamos un enlace por email o entra con Google. Sin contraseña.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense>
            <LoginForm />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
