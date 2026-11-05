"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/client";

type Status = "idle" | "sending" | "sent" | "google";

export function LoginForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  // /auth/callback redirige a /login?error=auth si el link es inválido o caducó.
  const [expired, setExpired] = useState(searchParams.get("error") === "auth");

  const busy = status === "sending" || status === "google";

  async function sendMagicLink(e?: React.FormEvent) {
    e?.preventDefault();
    if (busy) return;
    setStatus("sending");
    setError(null);
    setExpired(false);
    const { error: authError } = await createClient().auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (authError) {
      setError(
        "No pudimos enviar el enlace. Revisa el email e inténtalo de nuevo.",
      );
      setStatus("idle");
      return;
    }
    setStatus("sent");
  }

  async function signInWithGoogle() {
    if (busy) return;
    setStatus("google");
    setError(null);
    setExpired(false);
    const { error: authError } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (authError) {
      setError("No pudimos iniciar sesión con Google. Inténtalo de nuevo.");
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <div className="space-y-3 text-sm" role="status">
        <p>
          Te hemos enviado un enlace a <strong>{email.trim()}</strong>. Ábrelo
          para entrar en AdRadar.
        </p>
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => sendMagicLink()}
        >
          Reenviar enlace
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="w-full"
          onClick={() => setStatus("idle")}
        >
          Usar otro email
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {expired && (
        <p className="text-sm text-destructive" role="alert">
          El enlace ha caducado o no es válido. Escribe tu email para recibir
          uno nuevo.
        </p>
      )}
      <form className="space-y-3" onSubmit={sendMagicLink}>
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
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={error ? true : undefined}
          />
        </div>
        {error && (
          <p className="text-xs text-destructive" role="alert">
            {error}
          </p>
        )}
        <Button
          type="submit"
          className="w-full"
          disabled={busy}
          aria-busy={status === "sending"}
        >
          {status === "sending" && <Loader2 className="animate-spin" />}
          Enviar magic link
        </Button>
      </form>
      <div className="relative">
        <Separator />
        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">
          o
        </span>
      </div>
      <Button
        type="button"
        variant="outline"
        className="w-full"
        disabled={busy}
        aria-busy={status === "google"}
        onClick={signInWithGoogle}
      >
        {status === "google" && <Loader2 className="animate-spin" />}
        Continuar con Google
      </Button>
    </div>
  );
}
