import { BadgeCheck, MessageCircle } from 'lucide-react'
import { useDemo } from '../context/demoState'
import { buildWhatsAppUrl } from '../utils/helpers'

export function Insurance() {
  const { config, preset } = useDemo()

  return (
    <section id="obras-sociales" className="border-t border-slate-100 bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-clinical-600">
              Coberturas
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Obras Sociales y Prepagas
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">{preset.insuranceNote}</p>
          </div>
          <a
            href={buildWhatsAppUrl(
              config.whatsapp,
              `Hola, quiero consultar si mi obra social o prepaga tiene cobertura en ${config.centerName}.`,
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-clinical-300 hover:text-clinical-800 md:self-auto"
          >
            <MessageCircle className="h-4 w-4" />
            Consultar cobertura
          </a>
        </div>

        <div className="mt-9 flex flex-wrap gap-3">
          {preset.insurances.map((name) => (
            <span
              key={name}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-semibold text-slate-700"
            >
              <BadgeCheck className="h-4 w-4 text-clinical-600" />
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
