import { createContext, useContext } from 'react'
import type {
  Appointment,
  AppointmentStatus,
  BlockedSlot,
  DemoConfig,
  Preset,
  PresetId,
} from '../types'

export interface DemoContextValue {
  config: DemoConfig
  preset: Preset
  appointments: Appointment[]
  blockedSlots: BlockedSlot[]
  adminMode: boolean
  updateConfig: (patch: Partial<DemoConfig>) => void
  selectPreset: (presetId: PresetId) => void
  restorePresetDefaults: () => void
  addAppointment: (
    data: Omit<Appointment, 'id' | 'createdAt' | 'status' | 'reminderScheduled'>,
  ) => Appointment
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void
  removeAppointment: (id: string) => void
  addBlockedSlot: (slot: Omit<BlockedSlot, 'id'>) => void
  removeBlockedSlot: (id: string) => void
  resetDemoData: () => void
  getSlotState: (date: string, time: string, professionalId: string) => 'libre' | 'ocupado' | 'bloqueado'
}

export const DemoContext = createContext<DemoContextValue | null>(null)

export function useDemo(): DemoContextValue {
  const context = useContext(DemoContext)
  if (!context) throw new Error('useDemo debe usarse dentro de DemoProvider')
  return context
}
