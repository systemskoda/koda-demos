import { ExternalLink, MapPin, MessageCircle } from 'lucide-react'
import { useDemo } from '../context/demoState'
import { buildWhatsAppUrl } from '../utils/helpers'

export function Footer() {
  const { config, preset } = useDemo()

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-clinical-700 text-white">
                <MapPin className="h-4 w-4" />
              </div>
              <p className="text-sm font-semibold text-slate-900">{config.centerName}</p>
            </div>
            <p className="mt-3 text-sm text-slate-500">{config.address}</p>
            <p className="mt-1 text-xs text-slate-400">{preset.label}</p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Contacto</p>
            <a
              href={buildWhatsAppUrl(config.whatsapp, `Hola, quisiera hacer una consulta en ${config.centerName}.`)}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-clinical-700 hover:text-clinical-900"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp · {config.whatsapp}
            </a>
            <p className="mt-2 text-sm text-slate-500">Lunes a viernes · 09:00 a 18:00 hs</p>
          </div>

          <div className="sm:col-span-2 lg:col-span-1 lg:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Demo interactiva
            </p>
            <p className="mt-3 text-sm text-slate-500">
              Experiencia de gestión de turnos y recepción generada para{' '}
              <span className="font-medium text-slate-700">Koda Systems</span>.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} {config.centerName}. Todos los derechos reservados.</p>
          <a
            href="https://kodasystems.com.ar"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-slate-400 transition hover:text-clinical-700"
          >
            Koda Systems - Desarrollo de Sistemas a Medida (kodasystems.com.ar)
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </footer>
  )
}
