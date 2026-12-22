import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Lock,
  RotateCcw,
  Search,
  Trash2,
  UserX,
  Users,
  XCircle,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { useDemo } from '../context/demoState'
import { TIME_SLOTS } from '../data/presets'
import type { AppointmentStatus } from '../types'
import { capitalize, formatDateLong, formatDateShort, toDateKey } from '../utils/helpers'

interface AdminPanelProps {
  onBackToSite: () => void
}

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  Confirmado: 'border-clinical-200 bg-clinical-50 text-clinical-800',
  Atendido: 'border-sky-200 bg-sky-50 text-sky-800',
  Cancelado: 'border-rose-200 bg-rose-50 text-rose-800',
}

const STATUS_OPTIONS: AppointmentStatus[] = ['Confirmado', 'Atendido', 'Cancelado']

export function AdminPanel({ onBackToSite }: AdminPanelProps) {
  const {
    config,
    preset,
    appointments,
    blockedSlots,
    updateAppointmentStatus,
    removeAppointment,
    addBlockedSlot,
    removeBlockedSlot,
    resetDemoData,
  } = useDemo()

  const today = toDateKey(new Date())
  const [selectedDate, setSelectedDate] = useState<string>(today)
  const [showAllDays, setShowAllDays] = useState(false)
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'Todos'>('Todos')
  const [search, setSearch] = useState('')
  const [blockDate, setBlockDate] = useState<string>(today)
  const [blockTime, setBlockTime] = useState<string>(TIME_SLOTS[0])
  const [blockProfessional, setBlockProfessional] = useState<string>('all')
  const [blockReason, setBlockReason] = useState('')
  const [blockSaved, setBlockSaved] = useState(false)

  const filteredAppointments = useMemo(() => {
    return appointments
      .filter((item) => showAllDays || item.date === selectedDate)
      .filter((item) => statusFilter === 'Todos' || item.status === statusFilter)
      .filter((item) => {
        const query = search.trim().toLowerCase()
        if (!query) return true
        return (
          item.patientName.toLowerCase().includes(query) ||
          item.patientDni.toLowerCase().includes(query) ||
          item.treatmentName.toLowerCase().includes(query) ||
          item.professionalName.toLowerCase().includes(query)
        )
      })
      .sort((a, b) =>
        a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date),
      )
  }, [appointments, showAllDays, selectedDate, statusFilter, search])

  const todayAppointments = appointments.filter((item) => item.date === today)
  const countByStatus = (status: AppointmentStatus) =>
    appointments.filter((item) => item.status === status).length

  const handleBlockSubmit = (event: FormEvent) => {
    event.preventDefault()
    addBlockedSlot({
      date: blockDate,
      time: blockTime,
      professionalId: blockProfessional,
      reason: blockReason.trim() || 'Horario no disponible',
    })
    setBlockReason('')
    setBlockSaved(true)
    window.setTimeout(() => setBlockSaved(false), 2500)
  }

  const professionalLabel = (id: string) =>
    id === 'all'
      ? 'Todos los profesionales'
      : preset.professionals.find((item) => item.id === id)?.name ?? id

  return (
    <div className="min-h-[calc(100vh-73px)] bg-slate-50/70 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-clinical-600">
              Demo Admin · {config.centerName}
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Panel de Recepción
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Gestioná los turnos agendados, actualizá estados y bloqueá horarios en tiempo real.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-clinical-300 hover:text-clinical-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver al sitio
            </button>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:text-slate-900"
              title="Restaurar los turnos y bloqueos de ejemplo"
            >
              <RotateCcw className="h-4 w-4" />
              Restablecer demo
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={CalendarDays}
            label="Turnos para hoy"
            value={todayAppointments.length}
            tone="clinical"
          />
          <StatCard icon={CheckCircle2} label="Confirmados" value={countByStatus('Confirmado')} tone="emerald" />
          <StatCard icon={Users} label="Atendidos" value={countByStatus('Atendido')} tone="sky" />
          <StatCard icon={UserX} label="Cancelados" value={countByStatus('Cancelado')} tone="rose" />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
            <div className="border-b border-slate-100 p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Turnos agendados</h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {showAllDays
                      ? 'Mostrando todos los días'
                      : `Día seleccionado: ${capitalize(formatDateLong(selectedDate))}`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAllDays(false)
                      setSelectedDate(today)
                    }}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      !showAllDays && selectedDate === today
                        ? 'border-clinical-600 bg-clinical-50 text-clinical-800'
                        : 'border-slate-200 text-slate-600 hover:border-clinical-300'
                    }`}
                  >
                    Hoy
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAllDays((all) => !all)}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      showAllDays
                        ? 'border-clinical-600 bg-clinical-50 text-clinical-800'
                        : 'border-slate-200 text-slate-600 hover:border-clinical-300'
                    }`}
                  >
                    Todos los días
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="adminDate" className="block text-xs font-medium text-slate-500">
                    Filtrar por día
                  </label>
                  <input
                    id="adminDate"
                    type="date"
                    value={selectedDate}
                    onChange={(event) => {
                      if (event.target.value) {
                        setSelectedDate(event.target.value)
                        setShowAllDays(false)
                      }
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
                  />
                </div>
                <div>
                  <label htmlFor="adminStatus" className="block text-xs font-medium text-slate-500">
                    Estado
                  </label>
                  <select
                    id="adminStatus"
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value as AppointmentStatus | 'Todos')
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
                  >
                    <option value="Todos">Todos los estados</option>
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="adminSearch" className="block text-xs font-medium text-slate-500">
                    Buscar
                  </label>
                  <div className="relative mt-1">
                    <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      id="adminSearch"
                      type="text"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Paciente, DNI, tratamiento..."
                      className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-700"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3">Fecha y hora</th>
                    <th className="px-4 py-3">Paciente</th>
                    <th className="px-4 py-3">Tratamiento</th>
                    <th className="px-4 py-3">Profesional</th>
                    <th className="px-4 py-3">Obra social</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAppointments.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-5 py-12 text-center text-sm text-slate-500">
                        No hay turnos para los filtros seleccionados.
                      </td>
                    </tr>
                  )}
                  {filteredAppointments.map((appointment) => (
                    <tr key={appointment.id} className="hover:bg-slate-50/60">
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{appointment.time} hs</p>
                        <p className="text-xs capitalize text-slate-500">
                          {formatDateShort(appointment.date)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-900">{appointment.patientName}</p>
                        <p className="text-xs text-slate-500">
                          DNI {appointment.patientDni} · {appointment.phone}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">{appointment.treatmentName}</td>
                      <td className="px-4 py-3.5 text-slate-700">{appointment.professionalName}</td>
                      <td className="px-4 py-3.5 text-slate-600">{appointment.insurance}</td>
                      <td className="px-4 py-3.5">
                        <select
                          aria-label={`Estado del turno de ${appointment.patientName}`}
                          value={appointment.status}
                          onChange={(event) =>
                            updateAppointmentStatus(
                              appointment.id,
                              event.target.value as AppointmentStatus,
                            )
                          }
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold outline-none ${STATUS_STYLES[appointment.status]}`}
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => removeAppointment(appointment.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Eliminar turno de ${appointment.patientName}`}
                          title="Eliminar turno"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-2.5">
                <Lock className="h-5 w-5 text-clinical-700" />
                <h2 className="text-lg font-semibold text-slate-900">Bloquear horarios</h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Los horarios bloqueados dejan de estar disponibles en la reserva online.
              </p>

              <form onSubmit={handleBlockSubmit} className="mt-5 space-y-3.5">
                <div>
                  <label htmlFor="blockDate" className="block text-xs font-medium text-slate-600">
                    Fecha
                  </label>
                  <input
                    id="blockDate"
                    type="date"
                    required
                    value={blockDate}
                    onChange={(event) => setBlockDate(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="blockTime" className="block text-xs font-medium text-slate-600">
                      Horario
                    </label>
                    <select
                      id="blockTime"
                      value={blockTime}
                      onChange={(event) => setBlockTime(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot} hs
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="blockPro" className="block text-xs font-medium text-slate-600">
                      Profesional
                    </label>
                    <select
                      id="blockPro"
                      value={blockProfessional}
                      onChange={(event) => setBlockProfessional(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
                    >
                      <option value="all">Todos</option>
                      {preset.professionals.map((professional) => (
                        <option key={professional.id} value={professional.id}>
                          {professional.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="blockReason" className="block text-xs font-medium text-slate-600">
                    Motivo (opcional)
                  </label>
                  <input
                    id="blockReason"
                    type="text"
                    value={blockReason}
                    onChange={(event) => setBlockReason(event.target.value)}
                    placeholder="Ej. Capacitación, licencia..."
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-clinical-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-clinical-800"
                >
                  <Lock className="h-4 w-4" />
                  Bloquear horario
                </button>
                {blockSaved && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-clinical-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Horario bloqueado correctamente.
                  </p>
                )}
              </form>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Bloqueos activos</h3>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                  {blockedSlots.length}
                </span>
              </div>
              <div className="mt-4 space-y-2.5">
                {blockedSlots.length === 0 && (
                  <p className="text-xs text-slate-500">No hay horarios bloqueados.</p>
                )}
                {[...blockedSlots]
                  .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
                  .map((slot) => (
                    <div
                      key={slot.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                    >
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                          <Clock className="h-3.5 w-3.5 text-clinical-600" />
                          {slot.time} hs · <span className="capitalize">{formatDateShort(slot.date)}</span>
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {professionalLabel(slot.professionalId)} · {slot.reason}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeBlockedSlot(slot.id)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                        title="Desbloquear horario"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Quitar
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof CalendarDays
  label: string
  value: number
  tone: 'clinical' | 'emerald' | 'sky' | 'rose'
}) {
  const tones = {
    clinical: 'bg-clinical-50 text-clinical-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    sky: 'bg-sky-50 text-sky-700',
    rose: 'bg-rose-50 text-rose-700',
  }
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-2xl font-bold leading-none text-slate-900">{value}</p>
        <p className="mt-1 text-xs font-medium text-slate-500">{label}</p>
      </div>
    </div>
  )
}
