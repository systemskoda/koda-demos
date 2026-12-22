import { Calendar, Car, ClipboardList, MessageCircle, Send } from "lucide-react";
import { useEffect, useState } from "react";
import type { ShopConfig } from "../lib/config";
import { buildWhatsAppUrl } from "../lib/config";

type Props = {
  config: ShopConfig;
  preselectedService?: string;
};

const serviceOptions = [
  "Diagnóstico computarizado",
  "Service y cambio de aceite",
  "Frenos",
  "Tren delantero y suspensión",
  "Mecánica ligera",
  "Pre-VTV y revisión general",
  "Otro (lo detallo abajo)",
];

export function QuoteForm({ config, preselectedService }: Props) {
  const [vehicle, setVehicle] = useState("");
  const [year, setYear] = useState("");
  const [service, setService] = useState(preselectedService || "");
  const [detail, setDetail] = useState("");
  const [preferredDay, setPreferredDay] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (preselectedService) {
      setService(preselectedService);
    }
  }, [preselectedService]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicle.trim() || !service.trim()) {
      setError("Completá al menos el vehículo y el servicio para poder ayudarte.");
      return;
    }
    setError("");

    const lines = [
      `Hola ${config.shopName}, quiero pedir un presupuesto / turno.`,
      "",
      `*Nombre:* ${name.trim() || "—"}`,
      `*Vehículo:* ${vehicle.trim()}`,
      `*Año:* ${year.trim() || "—"}`,
      `*Servicio / Falla:* ${service.trim()}`,
      `*Detalle:* ${detail.trim() || "—"}`,
      `*Día preferido:* ${preferredDay.trim() || "A coordinar"}`,
      "",
      "¿Tienen disponibilidad? Gracias.",
    ];

    const url = buildWhatsAppUrl(config.whatsapp, lines.join("\n"));
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <section id="cotizar" className="relative py-20 sm:py-24">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_rgba(255,122,16,0.10),_transparent_60%)]" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <div>
            <p className="font-display text-sm font-semibold uppercase tracking-[0.25em] text-brand-400">
              Presupuesto sin compromiso
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl">
              Pedí tu presupuesto{" "}
              <span className="text-brand-400">en menos de 1 minuto</span>
            </h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-400">
              Completá estos datos y te armamos el mensaje listo para WhatsApp.
              Así nos contás todo de una y te respondemos más rápido.
            </p>

            <div className="mt-8 space-y-5">
              {[
                {
                  icon: MessageCircle,
                  title: "1. Completás el formulario",
                  desc: "Contanos qué necesita tu auto. Cuanto más detalle, mejor.",
                },
                {
                  icon: ClipboardList,
                  title: "2. Te respondemos por WhatsApp",
                  desc: "Te orientamos con un presupuesto estimado y disponibilidad.",
                },
                {
                  icon: Car,
                  title: "3. Traés el auto y lo resolvemos",
                  desc: "Te avisamos cuando está listo. Sin sorpresas en la factura.",
                },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="flex gap-4">
                    <div className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-brand-500/10 text-brand-400 ring-1 ring-brand-500/20">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium text-white">{step.title}</p>
                      <p className="text-sm text-slate-400">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-10 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">
              <p className="flex items-center gap-2 font-medium text-emerald-300">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
                Respondemos por WhatsApp en horario de atención
              </p>
              <p className="mt-2 text-sm text-slate-400">
                Si es una urgencia, usá el botón de <span className="text-slate-200">"Solicitar urgencia"</span> para que te prioricemos.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-steel-900/70 p-6 shadow-2xl shadow-black/20 backdrop-blur sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500 text-steel-950">
                <Send className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold text-white">
                  Solicitar presupuesto
                </h3>
                <p className="text-sm text-slate-400">Te respondemos a la brevedad</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-200">
                    Tu nombre
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej: Juan"
                    className="w-full rounded-lg border border-white/10 bg-steel-950/70 px-3.5 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-200">
                    Marca y modelo <span className="text-brand-400">*</span>
                  </span>
                  <input
                    type="text"
                    value={vehicle}
                    onChange={(e) => setVehicle(e.target.value)}
                    placeholder="Ej: VW Gol Trend"
                    required
                    className="w-full rounded-lg border border-white/10 bg-steel-950/70 px-3.5 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-200">
                    Año
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="Ej: 2018"
                    className="w-full rounded-lg border border-white/10 bg-steel-950/70 px-3.5 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-200">
                    Día preferido
                  </span>
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      value={preferredDay}
                      onChange={(e) => setPreferredDay(e.target.value)}
                      placeholder="Ej: Martes por la mañana"
                      className="w-full rounded-lg border border-white/10 bg-steel-950/70 py-3 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20"
                    />
                  </div>
                </label>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-200">
                  Servicio o falla que presenta <span className="text-brand-400">*</span>
                </span>
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  required
                  className="w-full rounded-lg border border-white/10 bg-steel-950/70 px-3.5 py-3 text-sm text-white outline-none transition focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20"
                >
                  <option value="" className="bg-steel-900">
                    Seleccioná un servicio
                  </option>
                  {serviceOptions.map((opt) => (
                    <option key={opt} value={opt} className="bg-steel-900">
                      {opt}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-200">
                  Detalle adicional
                </span>
                <textarea
                  value={detail}
                  onChange={(e) => setDetail(e.target.value)}
                  rows={3}
                  placeholder="Ej: Hace un ruido al frenar, prende la luz del ABS..."
                  className="w-full resize-none rounded-lg border border-white/10 bg-steel-950/70 px-3.5 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20"
                />
              </label>

              {error && (
                <p className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-6 py-3.5 text-base font-semibold text-[#0b3d1f] transition-all hover:bg-[#20bd5a]"
              >
                <MessageCircle className="h-5 w-5" />
                Enviar consulta por WhatsApp
              </button>

              <p className="text-center text-xs text-slate-500">
                Al enviar se abrirá WhatsApp con el mensaje listo. No guardamos tus datos.
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
