import {
  Activity,
  ArrowRight,
  CarFront,
  CircleDot,
  Cpu,
  Droplets,
  Wrench,
} from "lucide-react";
import type { ShopConfig } from "../lib/config";
import { buildWhatsAppUrl } from "../lib/config";

type Props = {
  config: ShopConfig;
  onSelectService: (service: string) => void;
};

const services = [
  {
    icon: Cpu,
    name: "Diagnóstico computarizado",
    description:
      "Escaneo completo con scanner profesional para detectar fallas electrónicas y de motor con precisión.",
    time: "30 - 60 min",
    tag: "Precisión",
  },
  {
    icon: Droplets,
    name: "Service y cambio de aceite",
    description:
      "Cambio de aceite, filtros y chequeo general por km. Mantené tu motor protegido y rendidor.",
    time: "45 - 90 min",
    tag: "Mantenimiento",
  },
  {
    icon: CircleDot,
    name: "Frenos",
    description:
      "Pastillas, discos, cilindros y líquido de frenos. Tu seguridad no se negocia.",
    time: "1 - 3 hs",
    tag: "Seguridad",
  },
  {
    icon: CarFront,
    name: "Tren delantero y suspensión",
    description:
      "Alineación, balanceo, parrillas, amortiguadores y rótulas. Volvé a manejar cómodo y seguro.",
    time: "2 - 4 hs",
    tag: "Confort",
  },
  {
    icon: Activity,
    name: "Mecánica ligera",
    description:
      "Embrague, distribución, correas, bomba de agua y reparaciones generales con repuestos de confianza.",
    time: "Según trabajo",
    tag: "Integral",
  },
  {
    icon: Wrench,
    name: "Pre-VTV y revisión general",
    description:
      "Revisión completa antes de la VTV: luces, frenos, tren delantero, emisiones y puntos críticos.",
    time: "1 - 2 hs",
    tag: "Tranquilidad",
  },
];

export function Services({ config, onSelectService }: Props) {
  const handleConsult = (serviceName: string) => {
    onSelectService(serviceName);
    const msg = `Hola ${config.shopName}, quiero consultar por el servicio de *${serviceName}* para mi vehículo.\n\nMarca/Modelo: \nAño: \nPatente (opcional): \nDetalle: `;
    window.open(buildWhatsAppUrl(config.whatsapp, msg), "_blank", "noopener,noreferrer");
  };

  return (
    <section id="servicios" className="relative py-20 sm:py-24">
      <div className="absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-brand-500/40 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.25em] text-brand-400">
            Nuestros servicios
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl">
            Todo lo que tu auto necesita,{" "}
            <span className="text-brand-400">en un solo lugar</span>
          </h2>
          <p className="mt-4 text-base text-slate-400">
            Trabajamos con herramientas profesionales y repuestos de primera línea.
            Te asesoramos con honestidad para que solo pagues lo que realmente hace falta.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <article
                key={service.name}
                className="group relative flex h-full flex-col rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-6 transition-all hover:-translate-y-1 hover:border-brand-500/40 hover:bg-white/[0.06]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400 ring-1 ring-brand-500/20 transition-colors group-hover:bg-brand-500 group-hover:text-steel-950">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                    {service.tag}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold text-white">
                  {service.name}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">
                  {service.description}
                </p>
                <div className="mt-5 flex items-center justify-between gap-4 border-t border-white/5 pt-4">
                  <p className="text-xs text-slate-400">
                    <span className="text-slate-500">Tiempo estimado:</span>{" "}
                    <span className="font-medium text-slate-300">{service.time}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleConsult(service.name)}
                  className="mt-4 inline-flex items-center gap-2 self-start text-sm font-semibold text-brand-400 transition-colors hover:text-brand-300"
                >
                  Consultar por este servicio
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </article>
            );
          })}
        </div>

        <p className="mt-8 text-center text-sm text-slate-500">
          ¿No ves lo que buscás?{" "}
          <button
            type="button"
            onClick={() => handleConsult("otro servicio")}
            className="font-medium text-brand-400 underline decoration-brand-400/30 underline-offset-4 hover:text-brand-300"
          >
            Escribinos igual
          </button>{" "}
          y te asesoramos.
        </p>
      </div>
    </section>
  );
}
