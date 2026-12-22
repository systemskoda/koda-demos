import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  CalendarDays,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  MessageCircle,
  UserRound,
  UserRoundCheck,
  CalendarClock,
  Info,
} from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useDemo } from '../context/demoState'
import { TIME_SLOTS } from '../data/presets'
import type { Appointment } from '../types'
import {
  addDays,
  buildWhatsAppUrl,
  capitalize,
  formatDateLong,
  formatDateShort,
  formatWeekdayShort,
  toDateKey,
} from '../utils/helpers'
import { TREATMENT_ICONS } from './TreatmentIcon'

interface BookingWizardProps {
  preselectedTreatmentId: string | null
  onPreselectedHandled: () => void
}

interface PatientForm {
  patientName: string
  patientDni: string
  insurance: string
  phone: string
}

const EMPTY_FORM: PatientForm = {
  patientName: '',
  patientDni: '',
  insurance: '',
  phone: '',
}

const STEPS = [
  { number: 1, label: 'Tratamiento y profesional', short: 'Servicio' },
  { number: 2, label: 'Fecha y horario', short: 'Horario' },
  { number: 3, label: 'Datos del paciente', short: 'Datos' },
] as const

export function BookingWizard({ preselectedTreatmentId, onPreselectedHandled }: BookingWizardProps) {
  const { config, preset, getSlotState, addAppointment } = useDemo()
  const today = useMemo(() => toDateKey(new Date()), [])

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)
  const [treatmentId, setTreatmentId] = useState<string>(preset.treatments[0].id)
  const [professionalId, setProfessionalId] = useState<string>(preset.professionals[0].id)
  const [date, setDate] = useState<string>(today)
  const [time, setTime] = useState<string>('')
  const [form, setForm] = useState<PatientForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof PatientForm, string>>>({})
  const [confirmed, setConfirmed] = useState<Appointment | null>(null)
  const [reminderPreview, setReminderPreview] = useState(false)
  const [weekOffset, setWeekOffset] = useState(0)

  useEffect(() => {
    setTreatmentId(preset.treatments[0].id)
    setProfessionalId(preset.professionals[0].id)
    setTime('')
    setStep(1)
    setConfirmed(null)
    setForm(EMPTY_FORM)
    setDate(today)
  }, [preset, today])

  useEffect(() => {
    if (preselectedTreatmentId) {
      setTreatmentId(preselectedTreatmentId)
      setStep(1)
      setConfirmed(null)
      onPreselectedHandled()
    }
  }, [preselectedTreatmentId, onPreselectedHandled])

  const selectedTreatment = preset.treatments.find((item) => item.id === treatmentId)
  const selectedProfessional = preset.professionals.find((item) => item.id === professionalId)
  const insuranceOptions = useMemo(() => {
    const options = [...preset.insurances]
    if (!options.includes('Particular')) options.push('Particular')
    return options
  }, [preset.insurances])

  const visibleDays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(new Date(), weekOffset * 7 + index)),
    [weekOffset],
  )

  const morningSlots = TIME_SLOTS.filter((slot) => slot < '13:00')
  const afternoonSlots = TIME_SLOTS.filter((slot) => slot >= '13:00')
  const availableCount = TIME_SLOTS.filter(
    (slot) => getSlotState(date, slot, professionalId) === 'libre',
  ).length

  const handleNextFromStepOne = () => {
    if (treatmentId && professionalId) setStep(2)
  }

  const handleNextFromStepTwo = () => {
    if (time && getSlotState(date, time, professionalId) === 'libre') setStep(3)
  }

  const validateForm = (): boolean => {
    const nextErrors: Partial<Record<keyof PatientForm, string>> = {}
    if (form.patientName.trim().length < 3) {
      nextErrors.patientName = 'Ingresá tu nombre y apellido.'
    }
    if (form.patientDni.replace(/\D/g, '').length < 7) {
      nextErrors.patientDni = 'Ingresá un DNI válido.'
    }
    if (!form.insurance) {
      nextErrors.insurance = 'Seleccioná una obra social o Particular.'
    }
    if (form.phone.replace(/\D/g, '').length < 8) {
      nextErrors.phone = 'Ingresá un teléfono de contacto válido.'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!validateForm() || !selectedTreatment || !selectedProfessional) return

    const appointment = addAppointment({
      treatmentId: selectedTreatment.id,
      treatmentName: selectedTreatment.name,
      professionalId: selectedProfessional.id,
      professionalName: selectedProfessional.name,
      date,
      time,
      patientName: form.patientName.trim(),
      patientDni: form.patientDni.trim(),
      insurance: form.insurance,
      phone: form.phone.trim(),
    })
    setConfirmed(appointment)
    setReminderPreview(false)
    setStep(4)
  }

  const handleReset = () => {
    setStep(1)
    setTime('')
    setForm({ ...EMPTY_FORM, insurance: form.insurance })
    setErrors({})
    setConfirmed(null)
    setReminderPreview(false)
  }

  const receiptMessage = confirmed
    ? `Hola ${confirmed.patientName}, te confirmamos tu turno en ${config.centerName}:\n\n` +
      `• Tratamiento: ${confirmed.treatmentName}\n` +
      `• Profesional: ${confirmed.professionalName}\n` +
      `• Fecha: ${capitalize(formatDateLong(confirmed.date))}\n` +
      `• Horario: ${confirmed.time} hs\n` +
      `• Obra social: ${confirmed.insurance}\n` +
      `• Dirección: ${config.address}\n\n` +
      `Recordatorio automático programado. ¡Te esperamos!`
    : ''

  const reminderMessage = confirmed
    ? `Recordatorio automático · ${config.centerName}: Hola ${confirmed.patientName}, te recordamos tu turno de ${confirmed.treatmentName} con ${confirmed.professionalName} mañana a las ${confirmed.time} hs. Respondé "CONFIRMO" o "CANCELO".`
    : ''

  const renderSlot = (slot: string) => {
    const slotState = getSlotState(date, slot, professionalId)
    const isSelected = time === slot
    const disabled = slotState !== 'libre'

    return (
      <button
        key={slot}
        type="button"
        disabled={disabled}
        onClick={() => setTime(slot)}
        className={`relative flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-sm font-semibold transition ${
          isSelected
            ? 'border-clinical-700 bg-clinical-700 text-white shadow-sm'
            : disabled
              ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300'
              : 'border-slate-200 bg-white text-slate-700 hover:border-clinical-400 hover:bg-clinical-50 hover:text-clinical-800'
        }`}
        title={slotState === 'bloqueado' ? 'Horario bloqueado por recepción' : slotState === 'ocupado' ? 'Horario ya ocupado' : 'Horario disponible'}
      >
        <span className={disabled ? 'line-through' : ''}>{slot}</span>
        {disabled && (
          <span className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-medium normal-case">
            {slotState === 'bloqueado' ? <Lock className="h-2.5 w-2.5" /> : null}
            {slotState === 'bloqueado' ? 'Bloqueado' : 'Ocupado'}
          </span>
        )}
      </button>
    )
  }

  return (
    <section id="turnos" className="border-t border-slate-100 bg-white py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-clinical-600">
            Reserva online
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Agendá tu turno en 3 pasos
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base text-slate-600">
            Elegí el tratamiento, el profesional y el horario que mejor te quede. Tu turno queda
            registrado al instante.
          </p>
        </div>

        {step !== 4 && (
          <div className="mt-10">
            <div className="flex items-center justify-center gap-2 sm:gap-4">
              {STEPS.map((item, index) => {
                const isActive = step === item.number
                const isDone = step > item.number
                return (
                  <div key={item.number} className="flex flex-1 items-center gap-2 sm:gap-4">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition ${
                          isDone
                            ? 'bg-clinical-600 text-white'
                            : isActive
                              ? 'bg-clinical-700 text-white ring-4 ring-clinical-100'
                              : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {isDone ? <Check className="h-4 w-4" /> : item.number}
                      </span>
                      <span
                        className={`hidden truncate text-sm font-medium sm:inline ${
                          isActive || isDone ? 'text-slate-900' : 'text-slate-400'
                        }`}
                      >
                        {item.label}
                      </span>
                      <span
                        className={`truncate text-xs font-medium sm:hidden ${
                          isActive || isDone ? 'text-slate-900' : 'text-slate-400'
                        }`}
                      >
                        {item.short}
                      </span>
                    </div>
                    {index < STEPS.length - 1 && (
                      <div
                        className={`hidden h-px flex-1 sm:block ${
                          step > item.number ? 'bg-clinical-400' : 'bg-slate-200'
                        }`}
                      />
                    )}
                  </div>
                )
              })}
            </div>

            <div className="mt-8 rounded-3xl border border-slate-200/90 bg-slate-50/50 p-5 shadow-soft sm:p-8">
              {step === 1 && (
                <div>
                  <div className="flex items-center gap-2.5">
                    <CalendarClock className="h-5 w-5 text-clinical-700" />
                    <h3 className="text-lg font-semibold text-slate-900">
                      1. Elegí el tratamiento
                    </h3>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {preset.treatments.map((treatment) => {
                      const Icon = TREATMENT_ICONS[treatment.icon]
                      const active = treatmentId === treatment.id
                      return (
                        <button
                          key={treatment.id}
                          type="button"
                          onClick={() => setTreatmentId(treatment.id)}
                          className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                            active
                              ? 'border-clinical-600 bg-clinical-50/80 ring-1 ring-clinical-600'
                              : 'border-slate-200 bg-white hover:border-clinical-300'
                          }`}
                        >
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                              active ? 'bg-clinical-700 text-white' : 'bg-slate-100 text-clinical-700'
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-slate-900">
                                {treatment.name}
                              </span>
                              <span className="shrink-0 text-xs font-medium text-slate-500">
                                {treatment.duration} min
                              </span>
                            </span>
                            <span className="mt-1 block text-xs leading-relaxed text-slate-500">
                              {treatment.description}
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>

                  <div className="mt-8 flex items-center gap-2.5">
                    <UserRoundCheck className="h-5 w-5 text-clinical-700" />
                    <h3 className="text-lg font-semibold text-slate-900">
                      2. Elegí el profesional
                    </h3>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    {preset.professionals.map((professional) => {
                      const active = professionalId === professional.id
                      return (
                        <button
                          key={professional.id}
                          type="button"
                          onClick={() => setProfessionalId(professional.id)}
                          className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                            active
                              ? 'border-clinical-600 bg-clinical-50/80 ring-1 ring-clinical-600'
                              : 'border-slate-200 bg-white hover:border-clinical-300'
                          }`}
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-clinical-700 text-xs font-bold text-white">
                            {professional.initials}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-slate-900">
                              {professional.name}
                            </span>
                            <span className="mt-0.5 block truncate text-xs text-slate-500">
                              {professional.specialty}
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>

                  <div className="mt-8 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextFromStepOne}
                      disabled={!treatmentId || !professionalId}
                      className="inline-flex items-center gap-2 rounded-xl bg-clinical-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-clinical-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Continuar a fecha y horario
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <CalendarDays className="h-5 w-5 text-clinical-700" />
                      <h3 className="text-lg font-semibold text-slate-900">Elegí la fecha</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setWeekOffset((offset) => Math.max(0, offset - 1))}
                        disabled={weekOffset === 0}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 disabled:opacity-40"
                      >
                        Anterior
                      </button>
                      <button
                        type="button"
                        onClick={() => setWeekOffset((offset) => Math.min(1, offset + 1))}
                        disabled={weekOffset === 1}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 disabled:opacity-40"
                      >
                        Siguiente
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7">
                    {visibleDays.map((day) => {
                      const key = toDateKey(day)
                      const active = date === key
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setDate(key)
                            setTime('')
                          }}
                          className={`rounded-xl border px-2 py-3 text-center transition ${
                            active
                              ? 'border-clinical-700 bg-clinical-700 text-white shadow-sm'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-clinical-300'
                          }`}
                        >
                          <p className={`text-[11px] uppercase ${active ? 'text-clinical-100' : 'text-slate-400'}`}>
                            {formatWeekdayShort(day)}
                          </p>
                          <p className="mt-1 text-lg font-bold leading-none">{day.getDate()}</p>
                          <p className={`mt-1 text-[11px] ${active ? 'text-clinical-100' : 'text-slate-400'}`}>
                            {new Intl.DateTimeFormat('es-AR', { month: 'short' }).format(day)}
                          </p>
                        </button>
                      )
                    })}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                    <span className="capitalize">Seleccionado: {formatDateLong(date)}</span>
                    <label className="inline-flex items-center gap-2">
                      Otra fecha:
                      <input
                        type="date"
                        min={today}
                        max={toDateKey(addDays(new Date(), 60))}
                        value={date}
                        onChange={(event) => {
                          if (event.target.value) {
                            setDate(event.target.value)
                            setTime('')
                          }
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
                      />
                    </label>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Clock className="h-5 w-5 text-clinical-700" />
                      <h3 className="text-lg font-semibold text-slate-900">
                        Franjas horarias · {selectedProfessional?.name}
                      </h3>
                    </div>
                    <span className="rounded-full bg-clinical-50 px-3 py-1 text-xs font-semibold text-clinical-700">
                      {availableCount} horarios libres
                    </span>
                  </div>

                  <div className="mt-4 space-y-5">
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Mañana
                      </p>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                        {morningSlots.map(renderSlot)}
                      </div>
                    </div>
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Tarde
                      </p>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                        {afternoonSlots.map(renderSlot)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-3 w-3 rounded border border-slate-200 bg-white" /> Libre
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-3 w-3 rounded bg-slate-200" /> Ocupado
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="h-3 w-3" /> Bloqueado por recepción
                    </span>
                  </div>

                  <div className="mt-8 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:text-slate-900"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Volver
                    </button>
                    <button
                      type="button"
                      onClick={handleNextFromStepTwo}
                      disabled={!time}
                      className="inline-flex items-center gap-2 rounded-xl bg-clinical-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-clinical-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Continuar a mis datos
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="flex items-center gap-2.5">
                    <UserRound className="h-5 w-5 text-clinical-700" />
                    <h3 className="text-lg font-semibold text-slate-900">
                      3. Completá tus datos
                    </h3>
                  </div>

                  <div className="mt-4 rounded-2xl border border-clinical-200 bg-clinical-50/60 p-4">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                      <span className="font-semibold text-clinical-900">
                        {selectedTreatment?.name} ({selectedTreatment?.duration} min)
                      </span>
                      <span className="text-slate-600">{selectedProfessional?.name}</span>
                      <span className="font-semibold text-clinical-800">
                        {capitalize(formatDateShort(date))} · {time} hs
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="patientName" className="block text-sm font-medium text-slate-700">
                        Nombre y apellido *
                      </label>
                      <input
                        id="patientName"
                        type="text"
                        value={form.patientName}
                        onChange={(event) => setForm({ ...form, patientName: event.target.value })}
                        placeholder="Ej. Ana Martínez"
                        className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-clinical-200 ${
                          errors.patientName ? 'border-rose-300' : 'border-slate-200 focus:border-clinical-500'
                        }`}
                      />
                      {errors.patientName && (
                        <p className="mt-1 text-xs text-rose-600">{errors.patientName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="patientDni" className="block text-sm font-medium text-slate-700">
                        DNI *
                      </label>
                      <input
                        id="patientDni"
                        type="text"
                        inputMode="numeric"
                        value={form.patientDni}
                        onChange={(event) => setForm({ ...form, patientDni: event.target.value })}
                        placeholder="Ej. 34.567.890"
                        className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-clinical-200 ${
                          errors.patientDni ? 'border-rose-300' : 'border-slate-200 focus:border-clinical-500'
                        }`}
                      />
                      {errors.patientDni && (
                        <p className="mt-1 text-xs text-rose-600">{errors.patientDni}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="insurance" className="block text-sm font-medium text-slate-700">
                        Obra social / Prepaga *
                      </label>
                      <select
                        id="insurance"
                        value={form.insurance}
                        onChange={(event) => setForm({ ...form, insurance: event.target.value })}
                        className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-clinical-200 ${
                          errors.insurance ? 'border-rose-300' : 'border-slate-200 focus:border-clinical-500'
                        }`}
                      >
                        <option value="">Seleccioná una opción</option>
                        {insuranceOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      {errors.insurance && (
                        <p className="mt-1 text-xs text-rose-600">{errors.insurance}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-slate-700">
                        Teléfono / WhatsApp *
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        value={form.phone}
                        onChange={(event) => setForm({ ...form, phone: event.target.value })}
                        placeholder="Ej. 11 5555-1234"
                        className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-clinical-200 ${
                          errors.phone ? 'border-rose-300' : 'border-slate-200 focus:border-clinical-500'
                        }`}
                      />
                      {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
                    </div>
                  </div>

                  <p className="mt-4 flex items-start gap-2 text-xs text-slate-500">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clinical-600" />
                    Demo comercial: los datos se guardan únicamente en tu navegador (localStorage) y se
                    visualizan en el Panel de Recepción.
                  </p>

                  <div className="mt-8 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:text-slate-900"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Volver
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-clinical-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-clinical-800"
                    >
                      <CalendarCheck className="h-4 w-4" />
                      Confirmar Turno
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {step === 4 && confirmed && (
          <div className="mx-auto mt-10 max-w-2xl rounded-3xl border border-clinical-200 bg-white p-6 shadow-soft sm:p-8">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-clinical-50 text-clinical-700">
                <CheckCircle2 className="h-9 w-9" strokeWidth={1.8} />
              </div>
              <h3 className="mt-4 text-2xl font-bold text-slate-900">¡Turno reservado con éxito!</h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Tu turno quedó confirmado en {config.centerName}. También podés verlo desde{' '}
                <span className="font-semibold text-clinical-700">Demo Admin</span>.
              </p>
            </div>

            <div className="mt-7 grid gap-3 rounded-2xl bg-slate-50 p-5 sm:grid-cols-2">
              <SummaryItem label="Tratamiento" value={`${confirmed.treatmentName} (${selectedTreatment?.duration ?? 30} min)`} />
              <SummaryItem label="Profesional" value={confirmed.professionalName} />
              <SummaryItem label="Fecha" value={capitalize(formatDateLong(confirmed.date))} />
              <SummaryItem label="Horario" value={`${confirmed.time} hs`} />
              <SummaryItem label="Paciente" value={confirmed.patientName} />
              <SummaryItem label="DNI" value={confirmed.patientDni} />
              <SummaryItem label="Obra social" value={confirmed.insurance} />
              <SummaryItem label="Teléfono" value={confirmed.phone} />
            </div>

            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-clinical-200 bg-clinical-50/70 p-3.5 text-xs text-clinical-900">
              <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-clinical-700" />
              <div>
                <p className="font-semibold">Recordatorio automático programado</p>
                <p className="mt-0.5 text-clinical-800/80">
                  Se enviará por WhatsApp 24 hs antes y 2 hs antes del turno para reducir ausentismos.
                </p>
              </div>
            </div>

            {reminderPreview && (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Vista previa · Recordatorio automático
                </p>
                <div className="mt-2 rounded-xl rounded-tl-sm bg-[#dcf8c6] p-3 text-sm text-slate-800 shadow-sm">
                  {reminderMessage}
                  <p className="mt-1 text-right text-[10px] text-slate-500">Auto · Programado</p>
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={buildWhatsAppUrl(config.whatsapp, receiptMessage)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-clinical-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-clinical-800"
              >
                <MessageCircle className="h-4 w-4" />
                Enviar comprobante por WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setReminderPreview((preview) => !preview)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-clinical-300 hover:text-clinical-800"
              >
                <BellRing className="h-4 w-4" />
                {reminderPreview ? 'Ocultar simulación' : 'Simular recordatorio'}
              </button>
            </div>

            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={handleReset}
                className="text-sm font-semibold text-clinical-700 hover:text-clinical-900"
              >
                Reservar otro turno
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-900">{value}</p>
    </div>
  )
}
