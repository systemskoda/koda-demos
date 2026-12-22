import { Palette, RotateCcw, X } from "lucide-react";
import { useState } from "react";
import type { ShopConfig } from "../lib/config";

type Props = {
  config: ShopConfig;
  onChange: (patch: Partial<ShopConfig>) => void;
  onReset: () => void;
};

export function ConfigPanel({ config, onChange, onReset }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-full border border-white/10 bg-steel-900/90 px-4 py-2.5 text-xs font-semibold text-slate-200 shadow-lg shadow-black/30 backdrop-blur transition hover:border-brand-500/50 hover:text-white"
        aria-label="Personalizar demo"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-steel-950">
          <Palette className="h-3.5 w-3.5" />
        </span>
        <span className="hidden sm:inline">Personalizar Demo - Koda Systems</span>
        <span className="sm:hidden">Personalizar Demo</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-start p-4 sm:items-center sm:justify-center">
          <button
            aria-label="Cerrar"
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-steel-900 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-2 rounded-full bg-brand-500/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-400 ring-1 ring-brand-500/20">
                  Koda Systems
                </p>
                <h3 className="mt-3 font-display text-xl font-semibold text-white">
                  Personalizar esta demo
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Cambiá los datos del taller y mirá cómo se adapta el sitio en tiempo real.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-2 text-slate-400 hover:bg-white/5 hover:text-white"
                aria-label="Cerrar panel"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-200">
                  Nombre del taller
                </span>
                <input
                  type="text"
                  value={config.shopName}
                  onChange={(e) => onChange({ shopName: e.target.value })}
                  className="w-full rounded-lg border border-white/10 bg-steel-950/70 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20"
                  placeholder="Ej: Taller Mecánico Integral"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-200">
                  Ciudad / Dirección
                </span>
                <input
                  type="text"
                  value={config.address}
                  onChange={(e) => {
                    const address = e.target.value;
                    // naive city extraction: last part after comma, or keep existing
                    const parts = address.split(",").map((p) => p.trim()).filter(Boolean);
                    const city = parts.length > 1 ? parts[parts.length - 1] : config.city;
                    onChange({ address, city });
                  }}
                  className="w-full rounded-lg border border-white/10 bg-steel-950/70 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20"
                  placeholder="Ej: Alberdi 2265, Bahía Blanca"
                />
                <p className="mt-1.5 text-xs text-slate-500">
                  La ciudad se toma del final de la dirección (después de la coma).
                </p>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-200">
                  Teléfono WhatsApp (con código de país)
                </span>
                <input
                  type="text"
                  value={config.whatsapp}
                  onChange={(e) => onChange({ whatsapp: e.target.value })}
                  className="w-full rounded-lg border border-white/10 bg-steel-950/70 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20"
                  placeholder="5492914000000"
                />
                <p className="mt-1.5 text-xs text-slate-500">
                  Formato recomendado: 549 + código de área + número (sin espacios).
                </p>
              </label>

              <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-steel-950/50 px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-200">Modo 24 hs / Auxilio</p>
                  <p className="text-xs text-slate-500">Cambia el mensaje principal del hero y los horarios.</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.is24hs}
                  onClick={() => onChange({ is24hs: !config.is24hs })}
                  className={`relative inline-flex h-7 w-12 flex-none items-center rounded-full transition ${
                    config.is24hs ? "bg-brand-500" : "bg-slate-700"
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                      config.is24hs ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
                Restablecer
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md bg-brand-500 px-4 py-2.5 text-sm font-semibold text-steel-950 hover:bg-brand-400"
              >
                Listo
              </button>
            </div>
            <p className="mt-4 text-[11px] text-slate-500">
              Los cambios se guardan en este navegador (localStorage). Ideal para mostrar la demo a un cliente.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
