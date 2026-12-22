import { Award, Stethoscope } from 'lucide-react'
import { useDemo } from '../context/demoState'

export function Team() {
  const { preset } = useDemo()

  return (
    <section id="equipo" className="border-t border-slate-100 bg-slate-50/60 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-clinical-600">
            Profesionales
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Nuestro equipo
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Profesionales matriculados con formación continua y trato cercano, enfocados en cuidar tu
            salud con criterio clínico y transparencia.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {preset.professionals.map((professional, index) => (
            <article
              key={professional.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-base font-bold ${
                    index === 1
                      ? 'bg-slate-800 text-white'
                      : index === 2
                        ? 'bg-clinical-100 text-clinical-800'
                        : 'bg-clinical-700 text-white'
                  }`}
                >
                  {professional.initials}
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-base font-semibold text-slate-900">
                    {professional.name}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-clinical-700">
                    <Award className="h-3.5 w-3.5 shrink-0" />
                    {professional.license}
                  </p>
                </div>
              </div>
              <p className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                <Stethoscope className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                {professional.specialty}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
