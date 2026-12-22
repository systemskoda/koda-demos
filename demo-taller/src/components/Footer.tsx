import { MapPin, Phone, Wrench } from "lucide-react";
import type { ShopConfig } from "../lib/config";
import { formatPhoneDisplay } from "../lib/config";

type Props = {
  config: ShopConfig;
};

export function Footer({ config }: Props) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#0a0d11]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500 text-steel-950">
                <Wrench className="h-5 w-5" strokeWidth={2.5} />
              </div>
              <div>
                <p className="font-display text-lg font-semibold uppercase tracking-wide text-white">
                  {config.shopName}
                </p>
                <p className="text-xs tracking-wider text-slate-400">Taller automotor en {config.city}</p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              Mecánica integral con honestidad, calidad y tiempos claros. Cuidamos tu auto como si
              fuera nuestro para que vuelvas a la ruta con tranquilidad.
            </p>
            <div className="mt-5 space-y-2 text-sm text-slate-300">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-400" />
                {config.address}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-brand-400" />
                {formatPhoneDisplay(config.whatsapp)}
              </p>
            </div>
          </div>

          <div>
            <p className="font-display text-sm font-semibold uppercase tracking-wider text-white">
              Servicios
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li>Diagnóstico computarizado</li>
              <li>Service y cambio de aceite</li>
              <li>Frenos</li>
              <li>Tren delantero y suspensión</li>
              <li>Mecánica ligera</li>
              <li>Pre-VTV</li>
            </ul>
          </div>

          <div>
            <p className="font-display text-sm font-semibold uppercase tracking-wider text-white">
              Horarios
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              {config.is24hs ? (
                <>
                  <li className="flex justify-between gap-4"><span>Lun a Dom</span><span className="text-slate-200">24 hs</span></li>
                  <li className="flex justify-between gap-4"><span>Auxilio</span><span className="text-emerald-400">Disponible</span></li>
                </>
              ) : (
                <>
                  <li className="flex justify-between gap-4"><span>Lun a Vie</span><span className="text-slate-200">08:00 - 18:00</span></li>
                  <li className="flex justify-between gap-4"><span>Sábados</span><span className="text-slate-200">08:00 - 13:00</span></li>
                  <li className="flex justify-between gap-4"><span>Domingos</span><span className="text-slate-500">Cerrado</span></li>
                </>
              )}
            </ul>
            <div className="mt-6">
              <a
                href="#cotizar"
                className="inline-flex rounded-md border border-brand-500/40 bg-brand-500/10 px-4 py-2.5 text-sm font-semibold text-brand-300 transition hover:bg-brand-500/20"
              >
                Pedir presupuesto
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            © {year} {config.shopName}. Todos los derechos reservados.
          </p>
          <p className="text-xs text-slate-500">
            Sitio web desarrollado a medida por{" "}
            <a
              href="https://kodasystems.com.ar"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-slate-300 underline decoration-brand-500/40 underline-offset-4 transition hover:text-brand-400"
            >
              Koda Systems
            </a>{" "}
            (kodasystems.com.ar)
          </p>
        </div>
      </div>
    </footer>
  );
}
