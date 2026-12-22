import { Car, Clock3, Shield, Wrench } from "lucide-react";

const items = [
  { icon: Wrench, label: "Mecánica integral", sub: "Todas las marcas" },
  { icon: Clock3, label: "Turnos ágiles", sub: "Respetamos tu tiempo" },
  { icon: Shield, label: "Trabajo garantizado", sub: "Transparencia total" },
  { icon: Car, label: "Nacionales e importados", sub: "Nafta, diésel y GNC" },
];

export function TrustBar() {
  return (
    <div className="border-y border-white/5 bg-steel-900/60">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-4 lg:px-8">
        {items.map(({ icon: Icon, label, sub }) => (
          <div key={label} className="flex items-center gap-3">
            <div className="flex h-11 w-11 flex-none items-center justify-center rounded-lg bg-brand-500/10 text-brand-400 ring-1 ring-brand-500/20">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{label}</p>
              <p className="text-xs text-slate-400">{sub}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
