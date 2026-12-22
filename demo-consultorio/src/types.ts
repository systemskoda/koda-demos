export type PresetId = 'odontologia' | 'kinesiologia' | 'estetica'

export type IconName =
  | 'stethoscope'
  | 'shield'
  | 'sparkles'
  | 'smile'
  | 'activity'
  | 'heart'
  | 'bone'
  | 'zap'
  | 'droplets'
  | 'sun'
  | 'scissors'
  | 'scan'
  | 'leaf'
  | 'flame'

export interface Treatment {
  id: string
  name: string
  duration: number
  description: string
  icon: IconName
}

export interface Professional {
  id: string
  name: string
  specialty: string
  license: string
  initials: string
}

export interface Preset {
  id: PresetId
  label: string
  shortLabel: string
  centerName: string
  address: string
  whatsapp: string
  heroBadge: string
  heroTitle: string
  heroAccent: string
  heroDescription: string
  specialtiesTitle: string
  specialtiesDescription: string
  treatments: Treatment[]
  professionals: Professional[]
  insurances: string[]
  insuranceNote: string
}

export interface DemoConfig {
  presetId: PresetId
  centerName: string
  address: string
  whatsapp: string
}

export type AppointmentStatus = 'Confirmado' | 'Atendido' | 'Cancelado'

export interface Appointment {
  id: string
  treatmentId: string
  treatmentName: string
  professionalId: string
  professionalName: string
  date: string
  time: string
  patientName: string
  patientDni: string
  insurance: string
  phone: string
  status: AppointmentStatus
  createdAt: string
  reminderScheduled: boolean
}

export interface BlockedSlot {
  id: string
  date: string
  time: string
  professionalId: string
  reason: string
}
