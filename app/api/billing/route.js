// GET /api/billing → plan actual, vencimiento y datos para pagar a mano.
//
// Solo sesión de la web (JWT). La demo no entra: su JWT está bloqueado en
// `authenticateJwt` (es una cuenta pública y no paga).
import { requireWebSession } from "../../../lib/api/keyManager";
import { apiError } from "../../../lib/api/log";
import { serviceClient } from "../../../lib/api/service";
import { DEFAULT_TZ, dateInTz } from "../../../lib/api/data";
import { featuresFor, getTierState } from "../../../lib/api/tiers";
import { PRO_PRICE_ARS, PRO_PRICE_LABEL, billingConfig } from "../../../lib/billing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(req) {
  const session = await requireWebSession(req);
  if (!session.ok)
    return apiError(session.status, session.code, session.message);

  const db = serviceClient();
  if (!db)
    return apiError(
      500,
      "server_misconfigured",
      "Falta configurar Supabase en el servidor."
    );

  const { data: profile, error } = await db
    .from("profiles")
    .select("tier, tier_expires_at, tier_source, timezone")
    .eq("id", session.auth.userId)
    .maybeSingle();

  if (error)
    return apiError(500, "server_error", "No se pudo leer el plan.");
  if (!profile) return apiError(404, "profile_not_found", "No existe tu perfil.");

  const tz = profile.timezone || DEFAULT_TZ;
  const state = getTierState(profile);
  const expiresOn = state.expiresAt
    ? dateInTz(tz, new Date(state.expiresAt))
    : null;
  const graceEndsOn = state.graceEndsAt
    ? dateInTz(tz, new Date(state.graceEndsAt))
    : null;

  return Response.json(
    {
      plan: {
        tier: state.tier,
        storedTier: state.storedTier,
        source: profile.tier_source || null,
        expiresOn,
        graceEndsOn,
        expired: state.expired,
        inGrace: state.inGrace,
        daysLeft: state.daysLeft,
        graceDaysLeft: state.graceDaysLeft,
      },
      features: featuresFor(state.tier),
      price: { ars: PRO_PRICE_ARS, label: PRO_PRICE_LABEL },
      billing: billingConfig(),
    },
    { headers: NO_STORE }
  );
}
