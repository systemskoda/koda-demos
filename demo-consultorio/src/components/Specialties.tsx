import { ArrowUpRight, Clock } from 'lucide-react'
import { useDemo } from '../context/demoState'
import { TREATMENT_ICONS } from './TreatmentIcon'

interface SpecialtiesProps {
  onSelectTreatment: (treatmentId: string) => void
}

export function Specialties({ onSelectTreatment }: SpecialtiesProps) {
  const { preset } = useDemo()

  return (
    <section id="tratamientos" className="border-t border-slate-100 bg-slate-50/60 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-clinical-600">
            {preset.shortLabel}
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {preset.specialtiesTitle}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            {preset.specialtiesDescription}
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {preset.treatments.map((treatment) => {
            const Icon = TREATMENT_ICONS[treatment.icon]
            return (
              <article
                key={treatment.id}
                className="group flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 transition hover:-translate-y-0.5 hover:border-clinical-300 hover:shadow-soft"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-clinical-50 text-clinical-700 transition group-hover:bg-clinical-700 group-hover:text-white">
                    <Icon className="h-5.5 w-5.5" strokeWidth={1.9} />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    <Clock className="h-3 w-3" />
                    {treatment.duration} min
                  </span>
                </div>

                <h3 className="mt-5 text-base font-semibold text-slate-900">{treatment.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {treatment.description}
                </p>

                <button
                  type="button"
                  onClick={() => onSelectTreatment(treatment.id)}
                  className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-clinical-700 transition hover:text-clinical-900"
                >
                  Reservar este turno
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
