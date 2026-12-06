// Configuración del cobro manual (Fase 1 del plan de negocio).
//
// No hay pasarela ni tabla de pagos: el usuario transfiere y el admin activa
// Pro desde /admin. Este módulo solo expone el precio y los datos de pago.
//
// `BILLING_ENABLED` arranca en false a propósito: el plan dice no cobrar hasta
// estar inscripto en el monotributo. Mientras esté apagado, /billing muestra el
// plan actual y una nota de "todavía no estamos cobrando"; cuando Nelson
// defina alias/CBU y se inscriba, se cargan las env y se prende.
export const PRO_PRICE_ARS = 10000;
export const PRO_PRICE_LABEL = "$10.000";

// No hay QR propio: el alias/CBU es lo que se comparte. Cuando esté definido se
// puede sumar la imagen del QR de la billetera (o generarla desde el alias).
export function billingConfig() {
  return {
    enabled: process.env.BILLING_ENABLED === "true",
    alias: (process.env.BILLING_ALIAS || "").trim() || null,
    cbu: (process.env.BILLING_CBU || "").trim() || null,
    holder: (process.env.BILLING_HOLDER || "").trim() || null,
    contact: (process.env.BILLING_CONTACT || "").trim() || null,
    // Imagen del QR de la billetera/banco (URL pública o archivo en /public).
    qrUrl: (process.env.BILLING_QR_URL || "").trim() || null,
  };
}
