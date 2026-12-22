import {
  ArrowRight,
  BadgeCheck,
  Clock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Siren,
} from "lucide-react";
import type { ShopConfig } from "../lib/config";
import { buildWhatsAppUrl } from "../lib/config";

type Props = {
  config: ShopConfig;
};

export function Hero({ config }: Props) {
  const presupuestoMsg = `Hola ${config.shopName}, quería pedir un presupuesto para mi vehículo. ¿Me podrían orientar?`;
  const auxilioMsg = `Hola ${config.shopName}, necesito AUXILIO / URGENCIA mecánica. Mi ubicación es: [indicar ubicación]. ¿Me pueden ayudar?`;

  const waPresupuesto = buildWhatsAppUrl(config.whatsapp, presupuestoMsg);
  const waAuxilio = buildWhatsAppUrl(config.whatsapp, auxilioMsg);

  return (
    <section id="inicio" className="relative overflow-hidden pt-24 sm:pt-28">
      <div className="absolute inset-0 -z-10">
        <img
          src="https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?q=80&w=1974&auto=format&fit=crop"
          alt="Mecánico trabajando en un taller automotor"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-steel-950 via-steel-950/92 to-steel-950/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-steel-950 via-transparent to-steel-950/40" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(135deg, #fff 0px, #fff 1px, transparent 1px, transparent 14px)",
          }}
        />
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:px-8 lg:pb-24 lg:pt-16">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>
            {config.is24hs ? (
              <span className="flex items-center gap-1.5">
                <Siren className="h-3.5 w-3.5 text-brand-400" />
                Auxilio mecánico 24 hs · Respondemos ahora
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-emerald-400" />
                Abierto ahora · Lun a Vie 8:00 a 18:00
              </span>
            )}
          </div>

          <p className="mt-6 font-display text-sm font-semibold uppercase tracking-[0.25em] text-brand-400">
            Confianza y rapidez en {config.city}
          </p>

          <h1 className="mt-4 font-display text-4xl font-bold uppercase leading-[0.95] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Tu auto en buenas manos.
            <span className="mt-2 block text-brand-400">Sin vueltas. Sin sorpresas.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Mecánica ligera, diagnóstico computarizado, frenos, tren delantero y service completo.
            Te explicamos cada trabajo y te pasamos el presupuesto antes de arrancar.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={waPresupuesto}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center gap-2 rounded-md bg-[#25D366] px-6 py-3.5 text-base font-semibold text-[#0b3d1f] shadow-lg shadow-emerald-950/30 transition-all hover:bg-[#20bd5a] hover:shadow-xl"
            >
              <MessageCircle className="h-5 w-5" />
              Pedir presupuesto por WhatsApp
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href={waAuxilio}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-md border border-brand-500/60 bg-brand-500/10 px-6 py-3.5 text-base font-semibold text-brand-300 transition-all hover:bg-brand-500/20 hover:text-brand-200"
            >
              <Siren className="h-5 w-5" />
              {config.is24hs ? "Pedir auxilio ahora" : "Solicitar urgencia"}
            </a>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 text-sm text-slate-300 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-md bg-brand-500/15 p-2 text-brand-400">
                <BadgeCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="font-semibold text-white">Presupuesto claro</p>
                <p className="text-slate-400">Sin costos ocultos</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-md bg-brand-500/15 p-2 text-brand-400">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="font-semibold text-white">Garantía en trabajos</p>
                <p className="text-slate-400">Repuestos de calidad</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-md bg-brand-500/15 p-2 text-brand-400">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <p className="font-semibold text-white">{config.city}</p>
                <p className="text-slate-400">Atención personalizada</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative hidden lg:block">
          <div className="absolute -right-6 -top-6 h-40 w-40 rounded-full bg-brand-500/20 blur-3xl" />
          <div className="absolute -bottom-10 left-10 h-40 w-40 rounded-full bg-brand-500/10 blur-3xl" />
          <div className="relative ml-auto max-w-md rounded-2xl border border-white/10 bg-steel-900/70 p-6 shadow-2xl backdrop-blur">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-400">
                  Atención hoy
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-white">
                  Tu próximo service, resuelto
                </p>
              </div>
              <div className="rounded-xl bg-brand-500/15 p-3 text-brand-400">
                <WrenchIcon />
              </div>
            </div>
            <ul className="mt-5 space-y-4">
              {[
                {
                  title: "Diagnóstico computarizado",
                  desc: "Detectamos la falla real, sin cambiar piezas al azar.",
                },
                {
                  title: "Mecánica integral",
                  desc: "Frenos, tren delantero, distribución, embrague y más.",
                },
                {
                  title: "Service programado",
                  desc: "Mantené tu garantía y el valor de tu vehículo.",
                },
              ].map((item) => (
                <li key={item.title} className="flex gap-3">
                  <span className="mt-1 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                    <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
                      <path
                        fillRule="evenodd"
                        d="M16.704 5.29a1 1 0 010 1.42l-7.5 7.5a1 1 0 01-1.42 0l-3.5-3.5a1 1 0 111.42-1.42l2.79 2.79 6.79-6.79a1 1 0 011.42 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </span>
                  <div>
                    <p className="font-medium text-white">{item.title}</p>
                    <p className="text-sm text-slate-400">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-xl border border-white/10 bg-steel-850/80 p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400">Respuesta promedio</p>
                  <p className="mt-1 font-display text-2xl font-semibold text-white">&lt; 15 min</p>
                </div>
                <div className="h-10 w-px bg-white/10" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400">Clientes satisfechos</p>
                  <p className="mt-1 font-display text-2xl font-semibold text-white">
                    4.9<span className="text-brand-400">★</span>
                  </p>
                </div>
                <div className="h-10 w-px bg-white/10" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400">En {config.city}</p>
                  <p className="mt-1 font-display text-2xl font-semibold text-white">+10 años</p>
                </div>
              </div>
            </div>
            <p className="mt-4 text-center text-xs text-slate-500">
              Atendemos todas las marcas · Nacionales e importados
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function WrenchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-7 w-7"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  );
}
