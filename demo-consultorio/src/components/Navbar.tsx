import { CalendarCheck, Menu, ShieldCheck, X } from 'lucide-react'
import { useState } from 'react'
import { useDemo } from '../context/demoState'

interface NavbarProps {
  view: 'public' | 'admin'
  onNavigate: (sectionId: string) => void
  onOpenAdmin: () => void
}

const NAV_ITEMS = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'tratamientos', label: 'Tratamientos' },
  { id: 'obras-sociales', label: 'Obras Sociales' },
  { id: 'equipo', label: 'Equipo' },
  { id: 'turnos', label: 'Turnos Online' },
]

export function Navbar({ view, onNavigate, onOpenAdmin }: NavbarProps) {
  const { config, preset, adminMode } = useDemo()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleNavigate = (id: string) => {
    setMobileOpen(false)
    onNavigate(id)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleNavigate('inicio')}
          className="flex min-w-0 items-center gap-3 text-left"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-clinical-700 text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold leading-tight text-slate-900 sm:text-base">
              {config.centerName}
            </p>
            <p className="truncate text-[11px] font-medium uppercase tracking-wider text-clinical-600">
              {preset.shortLabel}
            </p>
          </div>
        </button>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                view === 'public'
                  ? 'text-slate-600 hover:bg-clinical-50 hover:text-clinical-800'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {adminMode && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className={`rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors ${
                view === 'admin'
                  ? 'border-clinical-700 bg-clinical-50 text-clinical-800'
                  : 'border-slate-200 text-slate-700 hover:border-clinical-300 hover:text-clinical-800'
              }`}
            >
              Demo Admin
            </button>
          )}
          <button
            type="button"
            onClick={() => handleNavigate('turnos')}
            className="inline-flex items-center gap-2 rounded-lg bg-clinical-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-clinical-800"
          >
            <CalendarCheck className="h-4 w-4" />
            Reservar Turno
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden"
          aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-4 pt-2 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-clinical-50"
              >
                {item.label}
              </button>
            ))}
            {adminMode && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false)
                  onOpenAdmin()
                }}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-clinical-800 hover:bg-clinical-50"
              >
                Demo Admin
              </button>
            )}
            <button
              type="button"
              onClick={() => handleNavigate('turnos')}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-clinical-700 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <CalendarCheck className="h-4 w-4" />
              Reservar Turno
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
