import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import type { ShopConfig } from "../lib/config";
import { buildWhatsAppUrl, formatPhoneDisplay } from "../lib/config";

type Props = {
  config: ShopConfig;
};

export function Location({ config }: Props) {
  const mapQuery = encodeURIComponent(config.address);
  const mapSrc = `https://www.google.com/maps?q=${mapQuery}&output=embed`;
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
  const waLink = buildWhatsAppUrl(
    config.whatsapp,
    `Hola ${config.shopName}, quería consultar por un turno.`
  );

  const hours = config.is24hs
    ? [
        { day: "Lunes a Domingo", time: "Abierto las 24 hs" },
        { day: "Guardia de auxilio", time: "Disponible ahora" },
      ]
    : [
        { day: "Lunes a Viernes", time: "08:00 a 18:00" },
        { day: "Sábados", time: "08:00 a 13:00" },
        { day: "Domingos y feriados", time: "Cerrado (consultar urgencias)" },
      ];

  return (
    <section id="ubicacion" className="bg-steel-900/40 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-stretch">
          <div>
            <p className="font-display text-sm font-semibold uppercase tracking-[0.25em] text-brand-400">
              Dónde estamos
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl">
              Vení al taller o{" "}
              <span className="text-brand-400">escribinos por WhatsApp</span>
            </h2>
            <p className="mt-4 max-w-lg text-slate-400">
              Estamos en una ubicación de fácil acceso en {config.city}. Coordiná tu turno y te
              recibimos sin demoras.
            </p>

            <div className="mt-8 space-y-5">
              <div className="flex gap-4">
                <div className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-brand-500/10 text-brand-400 ring-1 ring-brand-500/20">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium text-white">Dirección</p>
                  <p className="text-sm text-slate-400">{config.address}</p>
                  <a
                    href={mapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-brand-400 hover:text-brand-300"
                  >
                    Cómo llegar <Navigation className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-brand-500/10 text-brand-400 ring-1 ring-brand-500/20">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium text-white">Horarios de atención</p>
                  <ul className="mt-2 space-y-1.5">
                    {hours.map((h) => (
                      <li key={h.day} className="flex items-center justify-between gap-6 text-sm">
                        <span className="text-slate-400">{h.day}</span>
                        <span className="font-medium text-slate-200">{h.time}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-brand-500/10 text-brand-400 ring-1 ring-brand-500/20">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium text-white">Teléfono / WhatsApp</p>
                  <p className="text-sm text-slate-400">{formatPhoneDisplay(config.whatsapp)}</p>
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-brand-400 hover:text-brand-300"
                  >
                    Escribir por WhatsApp
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-[#25D366] px-5 py-3 text-sm font-semibold text-[#0b3d1f] transition hover:bg-[#20bd5a]"
              >
                Agendar por WhatsApp
              </a>
              <a
                href={mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <Navigation className="h-4 w-4" />
                Abrir en Google Maps
              </a>
            </div>
          </div>

          <div className="min-h-[360px] overflow-hidden rounded-2xl border border-white/10 bg-steel-950 shadow-2xl">
            <iframe
              title={`Ubicación de ${config.shopName}`}
              src={mapSrc}
              className="h-full min-h-[360px] w-full grayscale-[30%] contrast-[1.05]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
