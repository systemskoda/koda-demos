import {
  ArrowRight,
  BellRing,
  CalendarCheck,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { useDemo } from '../context/demoState'
import { buildWhatsAppUrl, formatDateShort, toDateKey, addDays } from '../utils/helpers'

interface HeroProps {
  onBook: () => void
}

export function Hero({ onBook }: HeroProps) {
  const { config, preset } = useDemo()
  const whatsappMessage = `Hola, quisiera consultar por un turno en ${config.centerName}.`
  const today = toDateKey(new Date())
  const tomorrow = toDateKey(addDays(new Date(), 1))

  return (
    <section id="inicio" className="relative overflow-hidden bg-gradient-to-b from-clinical-50/80 via-white to-white">
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-clinical-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-slate-100/80 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-clinical-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-clinical-700 shadow-sm">
            <Sparkles className="h-3.5 w-3.5" />
            {preset.heroBadge}
          </span>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.12]">
            {preset.heroTitle} <span className="text-clinical-600">{preset.heroAccent}</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {preset.heroDescription}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onBook}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-clinical-700 px-6 py-3.5 text-sm font-semibold text-white shadow-soft transition hover:bg-clinical-800"
            >
              <CalendarCheck className="h-4.5 w-4.5" />
              Reservar Turno Online
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href={buildWhatsAppUrl(config.whatsapp, whatsappMessage)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-clinical-300 hover:text-clinical-800"
            >
              <MessageCircle className="h-4.5 w-4.5" />
              Consulta por WhatsApp
            </a>
          </div>

          <div className="mt-9 grid gap-3 border-t border-slate-200/80 pt-6 sm:grid-cols-3">
            <div className="flex items-center gap-2.5 text-sm text-slate-600">
              <Clock className="h-4 w-4 shrink-0 text-clinical-600" />
              <span>Reserva 24/7 en 1 minuto</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-slate-600">
              <BellRing className="h-4 w-4 shrink-0 text-clinical-600" />
              <span>Recordatorios automáticos</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-slate-600">
              <ShieldCheck className="h-4 w-4 shrink-0 text-clinical-600" />
              <span>Datos protegidos</span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-clinical-600" />
              {config.address}
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-soft sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-clinical-600">Agenda online</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">Próximos horarios</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-clinical-50 text-clinical-700">
                <CalendarCheck className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              {[today, tomorrow].map((day, index) => (
                <div
                  key={day}
                  className={`flex-1 rounded-xl border px-3 py-2.5 text-center ${
                    index === 0
                      ? 'border-clinical-600 bg-clinical-50 text-clinical-800'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <p className="text-[11px] font-medium uppercase">
                    {index === 0 ? 'Hoy' : 'Mañana'}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold capitalize">{formatDateShort(day)}</p>
                </div>
              ))}
            </div>

            <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {preset.professionals[0].name}
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {['09:30', '11:00', '14:30', '16:00', '16:30', '17:30'].map((slot, index) => (
                <div
                  key={slot}
                  className={`rounded-lg border py-2.5 text-center text-sm font-medium ${
                    index === 1
                      ? 'border-clinical-700 bg-clinical-700 text-white shadow-sm'
                      : index === 3
                        ? 'border-slate-100 bg-slate-50 text-slate-300 line-through'
                        : 'border-slate-200 text-slate-700'
                  }`}
                >
                  {slot}
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-xl bg-clinical-50/80 p-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-clinical-700 text-sm font-semibold text-white">
                {preset.professionals[0].initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {preset.treatments[0].name} · {preset.treatments[0].duration} min
                </p>
                <p className="truncate text-xs text-slate-500">{preset.professionals[0].specialty}</p>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-5 -left-3 hidden items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-soft sm:flex">
            <CheckCircle2 className="h-5 w-5 text-clinical-600" />
            <div>
              <p className="text-xs font-semibold text-slate-900">Turno confirmado</p>
              <p className="text-[11px] text-slate-500">Recordatorio automático activado</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
