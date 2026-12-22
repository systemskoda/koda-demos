import { Quote, Star } from "lucide-react";

const reviews = [
  {
    name: "Martín R.",
    neighborhood: "Barrio Universitario",
    text: "Llevé el auto por un ruido en el tren delantero. Me explicaron exactamente qué era, me pasaron presupuesto antes y quedó impecable. Precio justo y trato de primera.",
    service: "Tren delantero",
    time: "Hace 2 semanas",
  },
  {
    name: "Carolina G.",
    neighborhood: "Villa Mitre",
    text: "Me salvaron con la VTV. Hicieron la revisión completa y me dijeron solo lo que hacía falta cambiar. Se nota la honestidad, cosa rara en talleres. Súper recomendables.",
    service: "Pre-VTV",
    time: "Hace 1 mes",
  },
  {
    name: "Jorge L.",
    neighborhood: "Centro",
    text: "Service completo para mi Amarok. Cumplieron con los tiempos, usaron buenos repuestos y me mandaron fotos del proceso. Da mucha confianza. Vuelvo seguro.",
    service: "Service completo",
    time: "Hace 3 semanas",
  },
];

function Stars() {
  return (
    <div className="flex gap-0.5 text-amber-400">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className="h-4 w-4 fill-current" />
      ))}
    </div>
  );
}

export function Reviews() {
  return (
    <section id="opiniones" className="bg-steel-900/40 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:items-end">
          <div>
            <p className="font-display text-sm font-semibold uppercase tracking-[0.25em] text-brand-400">
              Opiniones reales
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl">
              La confianza se gana{" "}
              <span className="text-brand-400">trabajo a trabajo</span>
            </h2>
            <p className="mt-4 text-slate-400">
              Nuestros clientes vuelven y nos recomiendan. Eso es lo que más nos importa.
            </p>

            <div className="mt-8 inline-flex items-center gap-4 rounded-2xl border border-white/10 bg-steel-950/60 p-5">
              <div>
                <p className="font-display text-5xl font-bold text-white">4.9</p>
                <Stars />
              </div>
              <div className="h-14 w-px bg-white/10" />
              <div>
                <div className="flex items-center gap-2">
                  <GoogleMark />
                  <span className="text-sm font-medium text-slate-200">Google</span>
                </div>
                <p className="mt-1 text-sm text-slate-400">+120 reseñas</p>
                <p className="text-xs text-slate-500">Promedio de clientes locales</p>
              </div>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {reviews.map((r) => (
              <article
                key={r.name}
                className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <Stars />
                  <Quote className="h-5 w-5 text-brand-500/40" />
                </div>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-300">
                  “{r.text}”
                </p>
                <div className="mt-5 flex items-center gap-3 border-t border-white/5 pt-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500/15 font-display text-sm font-semibold text-brand-400">
                    {r.name
                      .split(" ")
                      .map((p) => p[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{r.name}</p>
                    <p className="text-xs text-slate-500">
                      {r.neighborhood} · {r.service}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-[11px] text-slate-500">{r.time}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.3-.9 2.4-2 3.1v2.6h3.2c1.9-1.7 3-4.3 3-7.5z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 5-0.9 6.7-2.4l-3.2-2.6c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.3H2.9v2.7C4.6 19.8 8 22 12 22z"
      />
      <path
        fill="#FBBC05"
        d="M6.2 13.7c-.2-.6-.3-1.2-.3-1.7s.1-1.2.3-1.7V7.6H2.9C2.3 8.9 2 10.4 2 12s.3 3.1.9 4.4l3.3-2.7z"
      />
      <path
        fill="#EA4335"
        d="M12 6.1c1.5 0 2.8.5 3.9 1.5l2.9-2.9C17 3 14.7 2 12 2 8 2 4.6 4.2 2.9 7.6l3.3 2.7c.8-2.5 3.1-4.2 5.8-4.2z"
      />
    </svg>
  );
}
