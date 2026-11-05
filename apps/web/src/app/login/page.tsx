import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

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
            UI de autenticación (mock). Conectaremos Supabase Auth después.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form className="space-y-3" action="/ads">
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="email">
                Email
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="tu@email.com"
                autoComplete="email"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="password">
                Contraseña
              </label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                required
              />
            </div>
            <Button type="submit" className="w-full">
              Continuar
            </Button>
          </form>
          <div className="relative">
            <Separator />
            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">
              o
            </span>
          </div>
          <Button variant="outline" className="w-full" asChild>
            <Link href="/ads">Continuar con Google</Link>
          </Button>
        </CardContent>
        <CardFooter className="justify-center text-sm text-muted-foreground">
          ¿Nuevo aquí?{" "}
          <Link href="/onboarding" className="ml-1 text-primary hover:underline">
            Crear cuenta
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
