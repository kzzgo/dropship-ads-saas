"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onMagicLink(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    const supabase = createClient();
    const origin = window.location.origin;
    const { error: err } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${origin}/auth/callback` },
    });
    setLoading(false);
    if (err) {
      setError(err.message);
      return;
    }
    setMessage("Revisa tu email: te enviamos el magic link.");
  }

  async function onGoogle() {
    setError(null);
    const supabase = createClient();
    const origin = window.location.origin;
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${origin}/auth/callback` },
    });
    if (err) setError(err.message);
  }

  return (
    <main>
      <h1>Entrar</h1>
      <div className="card">
        <form onSubmit={onMagicLink}>
          <label htmlFor="email">Email (magic link)</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@email.com"
          />
          <button type="submit" disabled={loading}>
            {loading ? "Enviando…" : "Enviar magic link"}
          </button>
        </form>
        {message && <p className="ok">{message}</p>}
        {error && <p className="err">{error}</p>}
      </div>
      <div className="card">
        <button type="button" className="secondary" onClick={onGoogle}>
          Continuar con Google
        </button>
      </div>
    </main>
  );
}
