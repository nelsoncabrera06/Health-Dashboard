"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../components/AuthContext";
import { getSupabase } from "../../lib/supabaseClient";
import "./billing.css";

const SOURCE_LABELS = {
  manual: "Manual",
  founder: "Programa fundadores",
  mercadopago: "Mercado Pago",
};

// YYYY-MM-DD sin pasar por Date: en Argentina `new Date("2027-06-06")` cae el
// 5/6 a las 21:00.
function fmtDay(value) {
  if (!value) return "—";
  const [y, m, d] = String(value).split("-").map(Number);
  if (!y || !m || !d) return value;
  return new Date(y, m - 1, d).toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function PlanRow({ label, children }) {
  return (
    <div className="bill-row">
      <span>{label}</span>
      <b>{children}</b>
    </div>
  );
}

export default function BillingPage() {
  const { user, ready, signOut } = useAuth();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(false);
  const [copied, setCopied] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const {
        data: { session },
      } = await getSupabase().auth.getSession();
      const token = session?.access_token;
      if (!token) throw new Error("Sesión inválida. Volvé a iniciar sesión.");
      const res = await fetch("/api/billing", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (body.code === "demo_not_allowed") {
          setBlocked(true);
          return;
        }
        throw new Error(body.error || "No se pudo leer tu plan.");
      }
      setData(body);
    } catch (e) {
      setError(e.message || "No se pudo leer tu plan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (ready && user) load();
  }, [ready, user, load]);

  // Sin sesión, al inicio con el login abierto (antes quedaba en "Cargando…").
  useEffect(() => {
    if (!ready || user) return;
    router.replace("/?login=1");
  }, [ready, user, router]);

  const copy = async (value, key) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied(""), 1800);
    } catch {
      // Sin permiso de portapapeles: el dato queda visible para copiar a mano.
    }
  };

  if (!ready || (loading && !data && !blocked)) {
    return (
      <div className="conn">
        <p className="muted">Cargando…</p>
      </div>
    );
  }

  const plan = data?.plan;
  const billing = data?.billing;
  const isPro = plan && plan.tier !== "free";
  const label = plan
    ? plan.tier === "pro"
      ? "Pro"
      : plan.tier === "premium"
      ? "Premium"
      : "Free"
    : "Free";

  return (
    <div className="conn bill">
      <header className="header">
        <Link href="/dashboard" className="brand">
          <div>
            <div className="title">Nutrition Dashboard</div>
            <div className="subtitle">Mi plan · facturación</div>
          </div>
        </Link>
        <div className="header-right">
          <Link href="/dashboard" className="btn btn-secondary">
            ← Volver
          </Link>
          <button className="btn btn-secondary" onClick={() => signOut()}>
            Cerrar sesión
          </button>
        </div>
      </header>

      {blocked ? (
        <div className="card conn-demo">
          <h2 className="conn-h2">La cuenta demo no tiene plan</h2>
          <p className="conn-sub">
            La demo es una cuenta pública y compartida. Creá tu cuenta para
            tener tu propio plan y tus datos.
          </p>
          <Link href="/logout" className="btn">
            Crear mi cuenta
          </Link>
        </div>
      ) : error ? (
        <p className="auth-error conn-error">{error}</p>
      ) : data ? (
        <>
          <section className="card bill-card">
            <div className="bill-head">
              <div>
                <h2 className="conn-h2">
                  Plan actual:{" "}
                  <span className={`bill-plan ${isPro ? "pro" : "free"}`}>
                    {label}
                  </span>
                </h2>
                <p className="conn-sub">
                  {isPro
                    ? "Tenés el producto completo."
                    : "Calorías y peso, con 10 mensajes de chat por día."}
                </p>
              </div>
            </div>

            <div className="bill-rows">
              {isPro && plan.expiresOn && (
                <PlanRow label="Vence">
                  {fmtDay(plan.expiresOn)}
                  {plan.daysLeft != null && plan.daysLeft >= 0 && (
                    <span className="bill-soft">
                      {" "}
                      ·{" "}
                      {plan.daysLeft === 0
                        ? "vence hoy"
                        : `en ${plan.daysLeft} ${
                            plan.daysLeft === 1 ? "día" : "días"
                          }`}
                    </span>
                  )}
                </PlanRow>
              )}
              {isPro && !plan.expiresOn && (
                <PlanRow label="Vencimiento">Sin vencimiento</PlanRow>
              )}
              {isPro && plan.source && (
                <PlanRow label="Origen">
                  {SOURCE_LABELS[plan.source] || plan.source}
                </PlanRow>
              )}
              {!isPro && <PlanRow label="Precio de Pro">$10.000/mes</PlanRow>}
              {!isPro && (
                <PlanRow label="Mensajes de chat">10 por día</PlanRow>
              )}
            </div>

            {plan.inGrace && (
              <p className="bill-warn">
                Tu Pro venció el {fmtDay(plan.expiresOn)}. Tenés los límites de
                Pro hasta el {fmtDay(plan.graceEndsOn)} (días de gracia); después
                pasás a Free sin perder tus datos.
              </p>
            )}
            {!isPro && plan.storedTier !== "free" && plan.expired && (
              <p className="bill-warn">
                Tu plan {plan.storedTier === "premium" ? "Premium" : "Pro"}{" "}
                venció el {fmtDay(plan.expiresOn)} y pasó a Free. Tus datos siguen
                guardados.
              </p>
            )}
          </section>

          <section className="card bill-card">
            <h2 className="conn-h2">
              {isPro ? "Renovación" : "Cómo pasar a Pro"}
            </h2>
            {billing?.enabled ? (
              <>
                <p className="conn-sub">
                  Transferí {data.price.label} por mes y avisanos para activar
                  tu plan. Es un cobro manual: no hay débito automático.
                </p>

                <div className="bill-pay">
                  <div className="bill-pay-row">
                    <span>Alias</span>
                    <code>{billing.alias || "A definir"}</code>
                    {billing.alias && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => copy(billing.alias, "alias")}
                      >
                        {copied === "alias" ? "Copiado" : "Copiar"}
                      </button>
                    )}
                  </div>
                  {billing.cbu && (
                    <div className="bill-pay-row">
                      <span>CBU/CVU</span>
                      <code>{billing.cbu}</code>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => copy(billing.cbu, "cbu")}
                      >
                        {copied === "cbu" ? "Copiado" : "Copiar"}
                      </button>
                    </div>
                  )}
                  {billing.holder && (
                    <div className="bill-pay-row">
                      <span>Titular</span>
                      <b>{billing.holder}</b>
                    </div>
                  )}
                </div>

                {billing.qrUrl && (
                  <div className="bill-qr-wrap">
                    <div className="bill-qr-title">QR para transferir</div>
                    <img
                      className="bill-qr"
                      src={billing.qrUrl}
                      alt="QR para transferir al alias"
                    />
                  </div>
                )}

                <ol className="bill-steps">
                  <li>Transferí {data.price.label} al alias o CBU.</li>
                  <li>
                    Avisanos el pago
                    {billing.contact ? (
                      <>
                        {" "}
                        por{" "}
                        <a
                          href={
                            billing.contact.includes("@")
                              ? `mailto:${billing.contact}`
                              : billing.contact
                          }
                          target="_blank"
                          rel="noreferrer"
                        >
                          {billing.contact}
                        </a>
                      </>
                    ) : (
                      " por el canal que te pasemos"
                    )}
                    .
                  </li>
                  <li>Activamos tu Pro y te avisamos. Listo.</li>
                </ol>
              </>
            ) : (
              <>
                {isPro ? (
                  <p className="conn-sub">
                    Tu plan está activo y todavía no estamos cobrando. Cuando se
                    habilite el pago te avisamos con tiempo; no tenés que hacer
                    nada por ahora.
                  </p>
                ) : (
                  <p className="conn-sub">
                    El cobro todavía no está habilitado. Estamos en la etapa
                    fundadores: quienes entren ahora tienen{" "}
                    <b>Pro gratis por 6 meses</b> a cambio de feedback.
                  </p>
                )}
                <div className="bill-placeholder">
                  <span>Alias / CBU</span>
                  <b>A definir</b>
                  <p>
                    Cuando se habilite el cobro vas a ver acá el alias, el CBU y
                    el QR para transferir. Todavía no hay que pagar nada.
                  </p>
                </div>
                {!isPro && (
                  <Link href="/precios#fundadores" className="btn">
                    Quiero ser fundador →
                  </Link>
                )}
              </>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
