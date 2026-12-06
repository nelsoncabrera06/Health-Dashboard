// Límites y features por tier. Es la única fuente de verdad: la usan las API
// keys (`keys`, `requestsPerDay`), el chat (`chatMessagesPerDay`) y el gating
// de la UI/API (`features`).
//
// Números definitivos (Nelson, 5-dic-2026, plan de negocio `El_negocio/plan.md`):
//   Free: solo calorías y peso, 10 mensajes/día, 1 key, 100 pedidos/día.
//   Pro:  los 4 gráficos, fotos, voz, historial completo, 100 mensajes/día,
//         3 keys, 5.000 pedidos/día.
// `premium` queda en el catálogo pero está DIFERIDO: el plan pago que se cobra
// es Pro. Sus números se mantienen por si se activa más adelante.
//
// Nelson, 24-nov-2026: el cupo del chat va atado al TIER, no al rol. Un admin
// con tier free tiene el cupo de free (si quiere más, se cambia el tier).
//
// `features`:
//   - macros: ver tarjetas/gráficos de proteína, carbos y grasas.
//   - photos / voice: foto o nota de voz en el chat.
//   - historyDays: días de historial visibles (null = completo). Es solo
//     visualización: no se borran filas de los usuarios Free.
//   - mealPlan / exportCsv: plan semanal y exportación (UI).
export const TIER_LIMITS = {
  free: {
    keys: 1,
    requestsPerDay: 100,
    chatMessagesPerDay: 10,
    features: {
      macros: false,
      photos: false,
      voice: false,
      historyDays: 30,
      mealPlan: false,
      exportCsv: false,
    },
  },
  pro: {
    keys: 3,
    requestsPerDay: 5000,
    chatMessagesPerDay: 100,
    features: {
      macros: true,
      photos: true,
      voice: true,
      historyDays: null,
      mealPlan: true,
      exportCsv: true,
    },
  },
  premium: {
    keys: 10,
    requestsPerDay: 100000,
    chatMessagesPerDay: 500,
    features: {
      macros: true,
      photos: true,
      voice: true,
      historyDays: null,
      mealPlan: true,
      exportCsv: true,
    },
  },
};

// La demo es un ROL, no un tier: cuenta pública y compartida, sin API keys y
// con un cupo de prueba bajo para que alcance para probar y no para vivir ahí.
export const DEMO_CHAT_MESSAGES_PER_DAY = 7;

// La demo muestra el producto completo (mismos features que Pro): es la
// vidriera de la app. El freno es el cupo de mensajes, no las features.
export const DEMO_FEATURES_TIER = "pro";

export function limitsFor(tier) {
  return TIER_LIMITS[tier] || TIER_LIMITS.free;
}

export function featuresFor(tier) {
  return limitsFor(tier).features;
}
