"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "../lib/supabaseClient";
import { sendPasswordReset } from "../lib/auth";

// Pantalla a la que vuelve el link de recuperación de Supabase.
//
// El link trae la sesión de recuperación en la URL (hash en el flujo implícito
// o `?code` en PKCE) y supabase-js la procesa sola. Mientras eso pasa no
// mostramos el formulario; si no hay sesión después de unos segundos, el link
// venció y se puede pedir uno nuevo desde acá.
export default function ResetPassword() {
  const router = useRouter();
  const [screen, setScreen] = useState("checking"); // checking | form | no-session | done
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Pedir un link nuevo (cuando el anterior venció o ya se usó).
  const [email, setEmail] = useState("");
  const [requestBusy, setRequestBusy] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [requestError, setRequestError] = useState("");

  useEffect(() => {
    let active = true;
    const supabase = getSupabase();

    const hash =
      typeof window !== "undefined" ? window.location.hash || "" : "";
    const search =
      typeof window !== "undefined" ? window.location.search || "" : "";
    const looksRecovery =
      hash.includes("access_token") ||
      hash.includes("type=recovery") ||
      search.includes("code=");

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") {
        setScreen("form");
      }
    });

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        if (data.session) setScreen("form");
        else if (!looksRecovery) setScreen("no-session");
      })
      .catch(() => {
        if (active) setScreen("no-session");
      });

    // Si el hash/code estaba y nunca apareció la sesión, el link no sirve.
    const timer = setTimeout(() => {
      if (!active) return;
      setScreen((s) => (s === "checking" ? "no-session" : s));
    }, 7000);

    return () => {
      active = false;
      clearTimeout(timer);
      sub.subscription.unsubscribe();
    };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setBusy(true);
    try {
      const { error: err } = await getSupabase().auth.updateUser({ password });
      if (err) throw new Error(err.message);
      setScreen("done");
    } catch (err) {
      setError(err.message || "No se pudo cambiar la contraseña.");
    } finally {
      setBusy(false);
    }
  };

  const request = async (e) => {
    e.preventDefault();
    setRequestError("");
    setRequestBusy(true);
    try {
      await sendPasswordReset(email);
      setRequestSent(true);
    } catch (err) {
      setRequestError(err.message || "No se pudo enviar el link.");
    } finally {
      setRequestBusy(false);
    }
  };

  return (
    <main className="reset-page">
      <div className="auth-modal">
        {screen === "checking" && (
          <>
            <h1 className="auth-title">Validando el link</h1>
            <p className="reset-note">Un segundo…</p>
          </>
        )}

        {screen === "no-session" && (
          <>
            <h1 className="auth-title">El link no es válido</h1>
            <p className="reset-note">
              Puede haber vencido o ya haberse usado. Pedí uno nuevo y te
              mandamos otro email.
            </p>
            {requestSent ? (
              <p className="auth-ok">
                Si el email está registrado, te mandamos un link nuevo. Revisá
                también el spam.
              </p>
            ) : (
              <form className="auth-form" onSubmit={request}>
                <label className="auth-field">
                  <span>Email</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    autoFocus
                    required
                  />
                </label>
                {requestError && <p className="auth-error">{requestError}</p>}
                <button
                  type="submit"
                  className="auth-submit"
                  disabled={requestBusy}
                >
                  {requestBusy ? "…" : "Enviar link nuevo"}
                </button>
              </form>
            )}
          </>
        )}

        {screen === "form" && (
          <>
            <h1 className="auth-title">Nueva contraseña</h1>
            <p className="reset-note">
              Elegí una contraseña nueva para tu cuenta.
            </p>
            <form className="auth-form" onSubmit={submit}>
              <label className="auth-field">
                <span>Contraseña nueva</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  autoFocus
                  minLength={6}
                  required
                />
              </label>
              <label className="auth-field">
                <span>Confirmar contraseña</span>
                <input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  autoComplete="new-password"
                  minLength={6}
                  required
                />
              </label>
              {error && <p className="auth-error">{error}</p>}
              <button type="submit" className="auth-submit" disabled={busy}>
                {busy ? "…" : "Guardar contraseña"}
              </button>
            </form>
          </>
        )}

        {screen === "done" && (
          <div className="reset-done">
            <span className="reset-check" aria-hidden="true">
              ✓
            </span>
            <h1 className="auth-title">Contraseña actualizada</h1>
            <p className="reset-note">
              Ya podés entrar con la contraseña nueva.
            </p>
            <button
              type="button"
              className="auth-submit"
              onClick={() => router.push("/dashboard")}
            >
              Ir al dashboard
            </button>
          </div>
        )}

        <p className="reset-footer">
          <Link href="/">Volver al inicio</Link>
        </p>
      </div>
    </main>
  );
}
