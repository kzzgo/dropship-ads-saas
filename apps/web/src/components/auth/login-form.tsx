"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MailCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { GoogleIcon } from "@/components/auth/google-icon";
import { createClient } from "@/lib/supabase/client";
import { authCallbackUrl, parseSignupPlan } from "@/lib/signup-plan";
import { isPasswordLoginEnabled, safeNextPath } from "@/lib/password-login";
import { CELEBRATE_KEY } from "@/lib/login-celebration";

const PASSWORD_LOGIN = isPasswordLoginEnabled();

type Status = "idle" | "sending" | "sent" | "google" | "password";

const RESEND_SECONDS = 30;

export function LoginForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const plan = parseSignupPlan(searchParams.get("plan"));
  const callbackUrl = () =>
    authCallbackUrl(window.location.origin, { plan, next: searchParams.get("next") });
  const [password, setPassword] = useState("");
  const [pwError, setPwError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  // /auth/callback redirige a /login?error=auth si el link es inválido o caducó.
  const [expired, setExpired] = useState(searchParams.get("error") === "auth");

  const busy = status === "sending" || status === "google" || status === "password";

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function sendMagicLink(e?: React.FormEvent) {
    e?.preventDefault();
    if (busy) return;
    setStatus("sending");
    setError(null);
    setExpired(false);
    try {
      const { error: authError } = await createClient().auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: callbackUrl(),
          // Queda en auth.users.raw_user_meta_data al crear la cuenta.
          ...(plan ? { data: { signup_plan: plan } } : {}),
        },
      });
      if (authError) {
        setError(
          "No pudimos enviar el enlace. Revisa el email e inténtalo de nuevo.",
        );
        setStatus("idle");
        return;
      }
      setCooldown(RESEND_SECONDS);
      setStatus("sent");
    } catch {
      toast.error("Error de red. Inténtalo de nuevo.");
      setStatus("idle");
    }
  }

  async function signInWithGoogle() {
    if (busy) return;
    setStatus("google");
    setError(null);
    setExpired(false);
    try {
      const { error: authError } = await createClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: callbackUrl() },
      });
      if (authError) {
        setError("No pudimos iniciar sesión con Google. Inténtalo de nuevo.");
        setStatus("idle");
      }
    } catch {
      toast.error("Error de red. Inténtalo de nuevo.");
      setStatus("idle");
    }
  }

  async function signInWithPassword(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setStatus("password");
    setPwError(null);
    try {
      const { error: authError } = await createClient().auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) {
        setPwError("Email o contraseña incorrectos");
        setStatus("idle");
        return;
      }
      try {
        sessionStorage.setItem(CELEBRATE_KEY, "1");
      } catch {
        // sin sessionStorage: sin confeti, el login sigue
      }
      router.replace(safeNextPath(searchParams.get("next")));
      router.refresh();
    } catch {
      toast.error("Error de red. Inténtalo de nuevo.");
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <div className="space-y-3">
        <div
          className="flex gap-3 rounded-xl border bg-brand-subtle p-4 text-sm"
          role="status"
        >
          <MailCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
          <p>
            Te hemos enviado un enlace a <strong>{email.trim()}</strong>.
            Caduca en 1 hora.
          </p>
        </div>
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="link"
            disabled={cooldown > 0}
            onClick={() => sendMagicLink()}
          >
            {cooldown > 0 ? `Reenviar (${cooldown} s)` : "Reenviar"}
          </Button>
          <Button type="button" variant="link" onClick={() => setStatus("idle")}>
            Usar otro email
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {plan === "waitlist" && (
        <div className="rounded-lg border bg-muted/40 p-3 text-sm text-foreground" role="status">
          Estás en la lista de espera. Entra con tu email y te avisamos cuando abramos cupos.
        </div>
      )}
      {expired && (
        <div
          className="rounded-lg bg-warning-subtle p-3 text-sm text-foreground"
          role="alert"
        >
          El enlace ha caducado o no es válido. Escribe tu email y te enviamos
          uno nuevo.
        </div>
      )}
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        loading={status === "google"}
        disabled={busy}
        onClick={signInWithGoogle}
      >
        {status !== "google" && <GoogleIcon className="size-4" />}
        Continuar con Google
      </Button>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <Separator className="flex-1" />o<Separator className="flex-1" />
      </div>
      <form className="space-y-4" onSubmit={sendMagicLink}>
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
            className="h-10"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={error ? true : undefined}
          />
          {error && (
            <p className="text-xs text-destructive" role="alert">
              {error}
            </p>
          )}
        </div>
        <Button
          type="submit"
          variant="action"
          size="lg"
          className="w-full"
          loading={status === "sending"}
          disabled={busy}
        >
          Enviar enlace mágico
        </Button>
      </form>
      {PASSWORD_LOGIN && (
        <form className="space-y-4" onSubmit={signInWithPassword}>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <Separator className="flex-1" />o con contraseña<Separator className="flex-1" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium" htmlFor="password">
              Contraseña
            </label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="h-10"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={pwError ? true : undefined}
            />
            {pwError && (
              <p className="text-xs text-destructive" role="alert">
                {pwError}
              </p>
            )}
          </div>
          <Button
            type="submit"
            variant="outline"
            size="lg"
            className="w-full"
            loading={status === "password"}
            disabled={busy || !email.trim()}
          >
            Entrar con contraseña
          </Button>
        </form>
      )}
      <p className="text-xs text-muted-foreground">
        Al continuar aceptas los{" "}
        {/* INTEGRATION(legal): URL real de Términos */}
        <a href="#" className="underline underline-offset-2">
          Términos
        </a>{" "}
        y la{" "}
        {/* INTEGRATION(legal): URL real de Privacidad */}
        <a href="#" className="underline underline-offset-2">
          Privacidad
        </a>
      </p>
    </div>
  );
}
