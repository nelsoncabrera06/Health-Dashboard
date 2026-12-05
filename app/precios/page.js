import Link from "next/link";
import FounderForm from "../../components/FounderForm";
import "./precios.css";

export const metadata = {
  title: "Precios — Nutrition Dashboard",
  description:
    "Empezá gratis. El plan Pro sale ARS 10.000/mes. Programa fundadores: 6 meses de Pro gratis a cambio de feedback.",
};

const FREE = [
  ["Calorías y peso", true],
  ["Chat de texto (10 mensajes/día)", true],
  ["30 días de historial", true],
  ["1 API key (100 pedidos/día)", true],
  ["Proteína, carbos y grasas", false],
  ["Fotos y notas de voz", false],
  ["Exportar CSV", false],
  ["Plan semanal y tips", false],
];

const PRO = [
  ["Todo lo de Free", true],
  ["Los 4 gráficos: calorías, proteína, carbos y grasas", true],
  ["100 mensajes de chat por día", true],
  ["Fotos y notas de voz", true],
  ["Historial completo", true],
  ["Exportar CSV", true],
  ["Plan semanal y tips", true],
  ["3 API keys (5.000 pedidos/día)", true],
];

const FAQ = [
  [
    "¿Cuándo empieza el cobro?",
    "Todavía no estamos cobrando. Estamos armando el primer grupo de fundadores, que entra con Pro gratis. El cobro con Mercado Pago se habilita cuando termine esa etapa.",
  ],
  [
    "¿Cómo se va a pagar?",
    "Transferencia bancaria o Mercado Pago, lo que te resulte más cómodo. Cuando se active el cobro te pasamos los datos y las instrucciones.",
  ],
  [
    "¿Puedo cancelar cuando quiera?",
    "Sí. No hay permanencia ni letra chica. Si cancelás, seguís con Pro hasta el final del período que ya pagaste y después pasás a Free.",
  ],
  [
    "¿Qué pasa con mis datos si dejo de pagar?",
    "No se borran. Pasás a Free y mantenés el acceso limitado; tus comidas, pesos y entrenamientos quedan guardados.",
  ],
  [
    "¿Las estimaciones son exactas?",
    "No. La AI estima calorías y macros con un margen de error. Sirve para seguir el hábito, no para precisiones clínicas. No reemplaza a un nutricionista.",
  ],
  [
    "¿Puedo usar la API o MCP?",
    "Sí. Free incluye 1 key y 100 pedidos por día; Pro suma 3 keys y 5.000 pedidos por día. La documentación está en /developers.",
  ],
];

function PlanCard({ name, price, sub, features, cta, href, highlight }) {
  return (
    <article className={`pr-card${highlight ? " pr-card-pro" : ""}`}>
      {highlight && <span className="pr-badge">Para uso diario</span>}
      <h2>{name}</h2>
      <div className="pr-price">{price}</div>
      {sub && <p className="pr-price-sub">{sub}</p>}
      <ul className="pr-features">
        {features.map(([label, on]) => (
          <li key={label} className={on ? "on" : "off"}>
            <span aria-hidden="true">{on ? "✓" : "×"}</span>
            {label}
          </li>
        ))}
      </ul>
      <Link className={`pr-btn ${highlight ? "pr-btn-primary" : "pr-btn-ghost"}`} href={href}>
        {cta}
      </Link>
    </article>
  );
}

export default function PreciosPage() {
  return (
    <div className="precios">
      <header className="pr-head">
        <div className="pr-wrap pr-head-inner">
          <Link href="/" className="pr-brand">
            <span className="pr-brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <rect x="3" y="18" width="5" height="10" rx="1.5" fill="#3b82f6" />
                <rect x="10.5" y="12" width="5" height="16" rx="1.5" fill="#22c55e" />
                <rect x="18" y="16" width="5" height="12" rx="1.5" fill="#a855f7" />
                <rect x="25.5" y="7" width="5" height="21" rx="1.5" fill="#14b8a6" />
              </svg>
            </span>
            Nutrition<span>Dashboard</span>
          </Link>
          <nav className="pr-nav" aria-label="Principal">
            <a href="/#funciones">Funciones</a>
            <Link href="/developers">Para agentes</Link>
            <a href="#faq">Preguntas</a>
            <Link href="/" className="pr-btn pr-btn-ghost">
              Probar la app
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="pr-hero">
          <div className="pr-wrap">
            <span className="pr-eyebrow">Precios de lanzamiento</span>
            <h1>
              Empezá gratis.
              <br />
              <span className="pr-grad">Pasate a Pro cuando te sirva.</span>
            </h1>
            <p className="pr-lead">
              Seguí comidas, macros y peso sin planillas. Sin tarjeta, sin
              permanencia y sin letra chica.
            </p>
            <div className="pr-hero-cta">
              <a className="pr-btn pr-btn-primary pr-btn-lg" href="#fundadores">
                Quiero ser fundador
              </a>
              <Link className="pr-btn pr-btn-ghost pr-btn-lg" href="/">
                Ver la app
              </Link>
            </div>
            <p className="pr-launch">
              Todavía no cobramos: el primer grupo entra con <b>Pro gratis</b> a
              cambio de feedback.
            </p>
          </div>
        </section>

        <section className="pr-plans" aria-label="Planes">
          <div className="pr-wrap pr-grid">
            <PlanCard
              name="Free"
              price="$0"
              sub="Para siempre"
              features={FREE}
              cta="Empezar gratis"
              href="/"
            />
            <PlanCard
              name="Pro"
              price={<s>ARS 10.000</s>}
              sub="por mes · gratis en la etapa fundadores"
              features={PRO}
              cta="Quiero ser fundador"
              href="#fundadores"
              highlight
            />
          </div>
          <div className="pr-wrap">
            <p className="pr-plans-note">
              Precios en pesos argentinos. Hoy no se cobra: el primer grupo
              entra gratis.
              <br />
              Etapa de fundadores: por ahora todos usan el producto completo.
              Los límites de Free y Pro se activan al abrir el cobro.
            </p>
          </div>
        </section>

        <section className="pr-founders" id="fundadores">
          <div className="pr-wrap pr-founders-grid">
            <div className="pr-founders-copy">
              <span className="pr-eyebrow">Programa fundadores</span>
              <h2>Pro gratis 6 meses.</h2>
              <p>
                Buscamos 20-30 personas para el primer grupo. Entran con{" "}
                <b>Pro completo sin pagar</b> y nos ayudan a pulir la app antes
                del lanzamiento pago.
              </p>
              <ul className="pr-benefits">
                <li>
                  <span aria-hidden="true">✓</span> Pro gratis 6 meses.
                </li>
                <li>
                  <span aria-hidden="true">✓</span> Acceso anticipado a las
                  funciones nuevas.
                </li>
                <li>
                  <span aria-hidden="true">✓</span> Canal directo para reportar
                  bugs y pedir mejoras.
                </li>
                <li>
                  <span aria-hidden="true">✓</span> Sin descuento de por vida:
                  al terminar, decidís si seguís pagando.
                </li>
              </ul>
              <p className="pr-founders-note">
                No prometemos funciones que no existen. Probás el producto
                actual con Pro desbloqueado.
              </p>
            </div>
            <div className="pr-form-card">
              <h3>Anotarme</h3>
              <p className="pr-form-sub">
                Dejanos tu email y te escribimos cuando abramos los cupos.
              </p>
              <FounderForm />
            </div>
          </div>
        </section>

        <section className="pr-faq" id="faq">
          <div className="pr-wrap">
            <h2 className="pr-h2">Preguntas frecuentes</h2>
            <div className="pr-faq-list">
              {FAQ.map(([q, a]) => (
                <details key={q} className="pr-faq-item">
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="pr-final">
          <div className="pr-wrap">
            <h2>Menos planillas. Más claridad.</h2>
            <p>
              Free alcanza para empezar. Pro es para el que ya lo usa todos los
              días.
            </p>
            <a className="pr-btn pr-btn-primary pr-btn-lg" href="#fundadores">
              Quiero ser fundador
            </a>
          </div>
        </section>
      </main>

      <footer className="pr-foot">
        <div className="pr-wrap pr-foot-grid">
          <div>
            <Link href="/" className="pr-brand">
              <span className="pr-brand-mark" aria-hidden="true">
                <svg viewBox="0 0 32 32" fill="none">
                  <rect x="3" y="18" width="5" height="10" rx="1.5" fill="#3b82f6" />
                  <rect x="10.5" y="12" width="5" height="16" rx="1.5" fill="#22c55e" />
                  <rect x="18" y="16" width="5" height="12" rx="1.5" fill="#a855f7" />
                  <rect x="25.5" y="7" width="5" height="21" rx="1.5" fill="#14b8a6" />
                </svg>
              </span>
              Nutrition<span>Dashboard</span>
            </Link>
            <p className="pr-foot-note">
              Nutrición y entrenamiento, simple. Las estimaciones son
              orientativas y no reemplazan a un nutricionista.
            </p>
          </div>
          <div className="pr-foot-links">
            <a href="/#funciones">Funciones</a>
            <a href="#faq">Preguntas</a>
            <Link href="/developers">API para agentes</Link>
            <a
              href="https://github.com/nelsoncabrera06/Health-Dashboard"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
