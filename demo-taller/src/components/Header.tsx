import { Menu, Phone, Wrench, X } from "lucide-react";
import { useState } from "react";
import type { ShopConfig } from "../lib/config";
import { buildWhatsAppUrl, formatPhoneDisplay } from "../lib/config";

type Props = {
  config: ShopConfig;
};

const navItems = [
  { label: "Servicios", href: "#servicios" },
  { label: "Cotizar", href: "#cotizar" },
  { label: "Opiniones", href: "#opiniones" },
  { label: "Ubicación", href: "#ubicacion" },
];

export function Header({ config }: Props) {
  const [open, setOpen] = useState(false);

  const waLink = buildWhatsAppUrl(
    config.whatsapp,
    `Hola ${config.shopName}, quería hacer una consulta.`
  );

  return (
    <header className="fixed top-0 left-0 right-0 z-40 border-b border-white/5 bg-steel-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <a href="#inicio" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500 text-steel-950 shadow-glow transition-transform group-hover:scale-105">
            <Wrench className="h-5 w-5" strokeWidth={2.5} />
          </div>
          <div className="leading-tight">
            <p className="font-display text-base font-semibold uppercase tracking-wide text-white sm:text-lg">
              {config.shopName}
            </p>
            <p className="text-[11px] uppercase tracking-[0.2em] text-slate-400">
              {config.city}
            </p>
          </div>
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-300 transition-colors hover:text-brand-400"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <a
            href={`tel:+${config.whatsapp.replace(/\D/g, "")}`}
            className="hidden items-center gap-2 text-sm text-slate-300 transition-colors hover:text-white lg:flex"
          >
            <Phone className="h-4 w-4 text-brand-400" />
            <span>{formatPhoneDisplay(config.whatsapp)}</span>
          </a>
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-brand-500 px-4 py-2.5 text-sm font-semibold text-steel-950 transition-all hover:bg-brand-400 hover:shadow-glow"
          >
            Pedir presupuesto
          </a>
        </div>

        <button
          type="button"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/10 text-slate-200 md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/5 bg-steel-950/95 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5 hover:text-brand-400"
              >
                {item.label}
              </a>
            ))}
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-md bg-brand-500 px-4 py-3 text-sm font-semibold text-steel-950"
            >
              Pedir presupuesto por WhatsApp
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
