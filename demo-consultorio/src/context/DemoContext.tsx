import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { PRESETS, TIME_SLOTS } from '../data/presets'
import { useLocalStorage } from '../hooks/useLocalStorage'
import type {
  Appointment,
  AppointmentStatus,
  BlockedSlot,
  DemoConfig,
  Preset,
  PresetId,
} from '../types'
import { addDays, createId, toDateKey } from '../utils/helpers'
import { DemoContext, type DemoContextValue } from './demoState'

function readConfigFromURL(): Partial<DemoConfig> {
  if (typeof window === 'undefined') return {}
  const p = new URLSearchParams(window.location.search)
  const patch: Partial<DemoConfig> = {}
  const nombre = p.get('nombre')?.trim()
  const ubicacion = p.get('ubicacion')?.trim()
  const wa = p.get('wa')?.replace(/\D/g, '')
  const rubroRaw = p.get('rubro')?.trim().toLowerCase()
  const rubroMap: Record<string, PresetId> = {
    odontologia: 'odontologia',
    odontología: 'odontologia',
    dental: 'odontologia',
    kinesiologia: 'kinesiologia',
    kinesiología: 'kinesiologia',
    estetica: 'estetica',
    estética: 'estetica',
  }
  const rubro = rubroRaw ? rubroMap[rubroRaw] : undefined
  if (nombre) patch.centerName = nombre
  if (ubicacion) patch.address = ubicacion
  if (wa) patch.whatsapp = wa
  if (rubro) {
    patch.presetId = rubro
    const preset = PRESETS[rubro]
    if (!nombre) patch.centerName = preset.centerName
    if (!ubicacion) patch.address = preset.address
    if (!wa) patch.whatsapp = preset.whatsapp
  }
  return patch
}

function hasAdminParam(): boolean {
  if (typeof window === 'undefined') return false
  return new URLSearchParams(window.location.search).get('admin') === '1'
}

const CONFIG_KEY = 'koda_demo_config_v1'
const DATA_KEY = 'koda_demo_data_v1'

interface PresetData {
  appointments: Appointment[]
  blockedSlots: BlockedSlot[]
}

type DemoData = Record<PresetId, PresetData>

function buildPresetData(preset: Preset): PresetData {
  const today = toDateKey(new Date())
  const tomorrow = toDateKey(addDays(new Date(), 1))
  const [first, second, third] = preset.professionals
  const [t0, t1, t2] = preset.treatments
  const now = new Date().toISOString()

  return {
    appointments: [
      {
        id: createId('turno'),
        treatmentId: t0.id,
        treatmentName: t0.name,
        professionalId: first.id,
        professionalName: first.name,
        date: today,
        time: '10:00',
        patientName: 'María González',
        patientDni: '32.456.789',
        insurance: preset.insurances[0],
        phone: '11 4567-8901',
        status: 'Confirmado',
        createdAt: now,
        reminderScheduled: true,
      },
      {
        id: createId('turno'),
        treatmentId: t1.id,
        treatmentName: t1.name,
        professionalId: second.id,
        professionalName: second.name,
        date: today,
        time: '11:30',
        patientName: 'Javier Rodríguez',
        patientDni: '28.910.344',
        insurance: preset.insurances[1] ?? preset.insurances[0],
        phone: '11 6123-4455',
        status: 'Atendido',
        createdAt: now,
        reminderScheduled: true,
      },
      {
        id: createId('turno'),
        treatmentId: t2.id,
        treatmentName: t2.name,
        professionalId: third.id,
        professionalName: third.name,
        date: tomorrow,
        time: '15:00',
        patientName: 'Lucía Fernández',
        patientDni: '41.205.778',
        insurance: 'Particular',
        phone: '11 5987-2210',
        status: 'Confirmado',
        createdAt: now,
        reminderScheduled: true,
      },
    ],
    blockedSlots: [
      {
        id: createId('bloqueo'),
        date: tomorrow,
        time: TIME_SLOTS[8],
        professionalId: 'all',
        reason: 'Capacitación del equipo',
      },
    ],
  }
}

function buildInitialData(): DemoData {
  return {
    odontologia: buildPresetData(PRESETS.odontologia),
    kinesiologia: buildPresetData(PRESETS.kinesiologia),
    estetica: buildPresetData(PRESETS.estetica),
  }
}

const defaultConfig: DemoConfig = {
  presetId: 'odontologia',
  centerName: PRESETS.odontologia.centerName,
  address: PRESETS.odontologia.address,
  whatsapp: PRESETS.odontologia.whatsapp,
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useLocalStorage<DemoConfig>(CONFIG_KEY, defaultConfig)
  const [data, setData] = useLocalStorage<DemoData>(DATA_KEY, buildInitialData)
  const [adminMode, setAdminMode] = useState<boolean>(() => hasAdminParam())

  useEffect(() => {
    const fromUrl = readConfigFromURL()
    if (Object.keys(fromUrl).length) {
      setConfig((prev) => {
        const merged = { ...prev, ...fromUrl }
        return JSON.stringify(prev) === JSON.stringify(merged) ? prev : merged
      })
    }
  }, [setConfig])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setAdminMode((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const preset = PRESETS[config.presetId] ?? PRESETS.odontologia
  const presetData = data[config.presetId] ?? buildPresetData(preset)

  const updatePresetData = useCallback(
    (updater: (current: PresetData) => PresetData) => {
      const presetId = config.presetId
      setData((prev) => ({
        ...prev,
        [presetId]: updater(prev[presetId] ?? buildPresetData(PRESETS[presetId])),
      }))
    },
    [config.presetId, setData],
  )

  const updateConfig = useCallback(
    (patch: Partial<DemoConfig>) => setConfig((prev) => ({ ...prev, ...patch })),
    [setConfig],
  )

  const selectPreset = useCallback(
    (presetId: PresetId) => {
      const next = PRESETS[presetId]
      setConfig({
        presetId,
        centerName: next.centerName,
        address: next.address,
        whatsapp: next.whatsapp,
      })
    },
    [setConfig],
  )

  const restorePresetDefaults = useCallback(() => {
    setConfig((prev) => ({
      ...prev,
      centerName: preset.centerName,
      address: preset.address,
      whatsapp: preset.whatsapp,
    }))
  }, [preset, setConfig])

  const addAppointment = useCallback(
    (appointmentData: Omit<Appointment, 'id' | 'createdAt' | 'status' | 'reminderScheduled'>) => {
      const appointment: Appointment = {
        ...appointmentData,
        id: createId('turno'),
        createdAt: new Date().toISOString(),
        status: 'Confirmado',
        reminderScheduled: true,
      }
      updatePresetData((current) => ({
        ...current,
        appointments: [appointment, ...current.appointments],
      }))
      return appointment
    },
    [updatePresetData],
  )

  const updateAppointmentStatus = useCallback(
    (id: string, status: AppointmentStatus) => {
      updatePresetData((current) => ({
        ...current,
        appointments: current.appointments.map((item) => (item.id === id ? { ...item, status } : item)),
      }))
    },
    [updatePresetData],
  )

  const removeAppointment = useCallback(
    (id: string) => {
      updatePresetData((current) => ({
        ...current,
        appointments: current.appointments.filter((item) => item.id !== id),
      }))
    },
    [updatePresetData],
  )

  const addBlockedSlot = useCallback(
    (slot: Omit<BlockedSlot, 'id'>) => {
      updatePresetData((current) => ({
        ...current,
        blockedSlots: [...current.blockedSlots, { ...slot, id: createId('bloqueo') }],
      }))
    },
    [updatePresetData],
  )

  const removeBlockedSlot = useCallback(
    (id: string) => {
      updatePresetData((current) => ({
        ...current,
        blockedSlots: current.blockedSlots.filter((slot) => slot.id !== id),
      }))
    },
    [updatePresetData],
  )

  const resetDemoData = useCallback(() => {
    updatePresetData(() => buildPresetData(preset))
  }, [preset, updatePresetData])

  const getSlotState = useCallback(
    (date: string, time: string, professionalId: string): 'libre' | 'ocupado' | 'bloqueado' => {
      const isBlocked = presetData.blockedSlots.some(
        (slot) =>
          slot.date === date &&
          slot.time === time &&
          (slot.professionalId === 'all' || slot.professionalId === professionalId),
      )
      if (isBlocked) return 'bloqueado'
      const isBooked = presetData.appointments.some(
        (item) =>
          item.date === date &&
          item.time === time &&
          item.professionalId === professionalId &&
          item.status !== 'Cancelado',
      )
      return isBooked ? 'ocupado' : 'libre'
    },
    [presetData],
  )

  const value = useMemo<DemoContextValue>(
    () => ({
      config,
      preset,
      appointments: presetData.appointments,
      blockedSlots: presetData.blockedSlots,
      adminMode,
      updateConfig,
      selectPreset,
      restorePresetDefaults,
      addAppointment,
      updateAppointmentStatus,
      removeAppointment,
      addBlockedSlot,
      removeBlockedSlot,
      resetDemoData,
      getSlotState,
    }),
    [
      config,
      preset,
      presetData,
      adminMode,
      updateConfig,
      selectPreset,
      restorePresetDefaults,
      addAppointment,
      updateAppointmentStatus,
      removeAppointment,
      addBlockedSlot,
      removeBlockedSlot,
      resetDemoData,
      getSlotState,
    ],
  )

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}
