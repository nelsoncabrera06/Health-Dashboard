// POST /api/founders — postulación al programa fundadores desde /precios.
//
// Es un formulario público (sin sesión). La tabla `founder_leads` tiene RLS
// sin policies: solo service_role escribe. Además del insert, se manda un
// aviso por email a NOTIFY_EMAIL_TO con Resend (best-effort). Si la tabla
// todavía no existe pero el email está configurado, el lead igual llega.
import { serviceClient } from "../../../lib/api/service";
import { apiError } from "../../../lib/api/log";
import { emailConfigured, sendEmail } from "../../../lib/notifications";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_PER_HOUR = 3;
const HOUR = 60 * 60 * 1000;

// Rate limit en memoria: frena el spam de un script desde la misma IP.
// En serverless se puede exceder al cambiar de instancia; aceptado para un
// formulario de baja frecuencia.
const hits = new Map();

function clientIp(req) {
  const fwd = req.headers.get("x-forwarded-for") || "";
  return fwd.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

function takeSlot(ip) {
  const now = Date.now();
  if (hits.size > 2000) {
    for (const [k, v] of hits) if (v.reset <= now) hits.delete(k);
  }
  const current = hits.get(ip);
  if (!current || current.reset <= now) {
    hits.set(ip, { count: 1, reset: now + HOUR });
    return true;
  }
  if (current.count >= MAX_PER_HOUR) return false;
  current.count += 1;
  return true;
}

function text(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtDate() {
  try {
    return new Date().toLocaleString("es-AR", {
      timeZone: "America/Buenos_Aires",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return new Date().toISOString();
  }
}

function leadEmail({ name, email, goal, currentUser, source }) {
  const rows = [
    ["Nombre", name],
    ["Email", email],
    ["Ya usa la app", currentUser ? "Sí" : "Todavía no"],
    ["Origen", source || "precios"],
    ["Fecha", fmtDate()],
  ]
    .map(
      ([k, v]) =>
        `<tr><td style="padding:4px 12px 4px 0;color:#64748b">${escapeHtml(
          k
        )}</td><td style="padding:4px 0"><strong>${escapeHtml(
          v
        )}</strong></td></tr>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:24px;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0f172a">
    <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:24px">
      <h1 style="margin:0 0 6px;font-size:20px">Nuevo postulante a fundador</h1>
      <p style="margin:0 0 18px;color:#475569;font-size:14px">Alguien se anotó desde /precios.</p>
      <table style="font-size:14px;border-collapse:collapse">${rows}</table>
      ${
        goal
          ? `<div style="margin:18px 0 0;padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px">
               <div style="font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#64748b;margin-bottom:4px">Qué quiere mejorar</div>
               <div style="font-size:14px;white-space:pre-wrap">${escapeHtml(
                 goal
               )}</div>
             </div>`
          : ""
      }
    </div>
  </body>
</html>`;

  const plain = [
    "Nuevo postulante a fundador",
    `Nombre: ${name}`,
    `Email: ${email}`,
    `Ya usa la app: ${currentUser ? "Sí" : "Todavía no"}`,
    `Origen: ${source || "precios"}`,
    `Fecha: ${fmtDate()}`,
    goal ? `Qué quiere mejorar: ${goal}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return { subject: `Fundador: ${name}`, html, text: plain };
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return apiError(400, "invalid_body", "El cuerpo no es JSON válido.");
  }

  // Honeypot: un humano no lo ve. Si viene completo, es un bot.
  if (text(body?.website, 200)) {
    return Response.json({ ok: true }, { status: 201, headers: NO_STORE });
  }

  const name = text(body?.name, 80);
  const email = text(body?.email, 200).toLowerCase();
  const goal = text(body?.goal, 600);
  const currentUser = body?.currentUser === true;
  const commitment = body?.commitment === true;
  const source = text(body?.source, 40) || "precios";

  if (name.length < 2)
    return apiError(400, "invalid_name", "Poné tu nombre.");
  if (!EMAIL_RE.test(email))
    return apiError(400, "invalid_email", "Revisá el email.");
  if (!commitment)
    return apiError(
      400,
      "commitment_required",
      "Marcá el compromiso para postularte al programa."
    );
  if (!takeSlot(clientIp(req)))
    return apiError(
      429,
      "rate_limited",
      "Muchos intentos seguidos. Probá de nuevo en un rato."
    );

  const db = serviceClient();
  let stored = false;
  let duplicate = false;

  if (db) {
    const { error } = await db.from("founder_leads").insert({
      name,
      email,
      goal: goal || null,
      is_current_user: currentUser,
      commitment,
      source,
    });
    if (!error) stored = true;
    else if (error.code === "23505") duplicate = true;
    else if (error.code !== "42P01" && error.code !== "PGRST205")
      console.error("founder_leads insert:", error.code);
  }

  if (duplicate) {
    return Response.json(
      { ok: true, already: true },
      { status: 200, headers: NO_STORE }
    );
  }

  let emailed = false;
  if (emailConfigured()) {
    const mail = await sendEmail(leadEmail({ name, email, goal, currentUser, source }));
    emailed = mail.ok;
  }

  if (!stored && !emailed)
    return apiError(
      503,
      "not_saved",
      "No pudimos guardar tu postulación. Probá de nuevo en un rato."
    );

  return Response.json({ ok: true }, { status: 201, headers: NO_STORE });
}
