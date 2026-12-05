"use client";

import { useState } from "react";

const EMPTY = {
  name: "",
  email: "",
  goal: "",
  currentUser: false,
  commitment: false,
  website: "",
};

export default function FounderForm() {
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState("idle"); // idle | sending | ok
  const [error, setError] = useState("");

  const set = (key) => (e) =>
    setForm((f) => ({
      ...f,
      [key]:
        e.target.type === "checkbox" ? e.target.checked : e.target.value,
    }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.commitment) {
      setError("Marcá el compromiso para postularte al programa.");
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/founders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, source: "precios" }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(
          body.error || "No pudimos guardar tu postulación. Probá de nuevo."
        );
      setState("ok");
    } catch (err) {
      setError(err.message || "No pudimos guardar tu postulación.");
      setState("idle");
    }
  };

  if (state === "ok") {
    return (
      <div className="pr-form-ok" role="status">
        <span className="pr-ok-mark" aria-hidden="true">
          ✓
        </span>
        <h3>Quedaste anotado{form.name ? `, ${form.name}` : ""}.</h3>
        <p>
          Te escribimos al email que dejaste cuando abramos los cupos. Mientras
          tanto podés usar la app gratis.
        </p>
        <a className="pr-btn pr-btn-primary" href="/">
          Ir a la app
        </a>
      </div>
    );
  }

  const sending = state === "sending";

  return (
    <form className="pr-form" onSubmit={submit} noValidate>
      <div className="pr-field">
        <label htmlFor="founder-name">Nombre</label>
        <input
          id="founder-name"
          type="text"
          value={form.name}
          onChange={set("name")}
          placeholder="Cómo te llamás"
          autoComplete="name"
          maxLength={80}
          required
        />
      </div>

      <div className="pr-field">
        <label htmlFor="founder-email">Email</label>
        <input
          id="founder-email"
          type="email"
          value={form.email}
          onChange={set("email")}
          placeholder="tu@email.com"
          autoComplete="email"
          maxLength={200}
          required
        />
      </div>

      <div className="pr-field">
        <label htmlFor="founder-goal">
          ¿Qué te gustaría mejorar? <span>(opcional)</span>
        </label>
        <textarea
          id="founder-goal"
          value={form.goal}
          onChange={set("goal")}
          placeholder="Contanos qué usás hoy, qué te falta o qué te gustaría que haga la app."
          rows={3}
          maxLength={600}
        />
      </div>

      <label className="pr-check">
        <input
          type="checkbox"
          checked={form.currentUser}
          onChange={set("currentUser")}
        />
        <span>Ya estoy usando la app</span>
      </label>

      <label className="pr-check">
        <input
          type="checkbox"
          checked={form.commitment}
          onChange={set("commitment")}
        />
        <span>
          Me comprometo a probarla 2-3 veces por semana y mandar feedback cada
          dos semanas.
        </span>
      </label>

      {/* Honeypot: invisible para personas. */}
      <div className="pr-hp" aria-hidden="true">
        <label htmlFor="founder-website">No completar</label>
        <input
          id="founder-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={set("website")}
        />
      </div>

      <button className="pr-btn pr-btn-primary pr-submit" type="submit" disabled={sending}>
        {sending ? "Enviando..." : "Quiero ser fundador"}
      </button>

      {error && (
        <p className="pr-form-error" role="alert">
          {error}
        </p>
      )}

      <p className="pr-fine">
        Usamos tu email solo para contactarte por el programa. Sin spam y sin
        compartirlo con terceros.
      </p>
    </form>
  );
}
