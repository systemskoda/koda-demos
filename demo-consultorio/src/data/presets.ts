import type { Preset, PresetId } from '../types'

export const PRESETS: Record<PresetId, Preset> = {
  odontologia: {
    id: 'odontologia',
    label: 'Odontología',
    shortLabel: 'Odontología',
    centerName: 'Clínica Odontológica San Martín',
    address: 'Av. San Martín 2450, Piso 2 · San Isidro, Buenos Aires',
    whatsapp: '5491123456789',
    heroBadge: 'Odontología integral · Atención con turno previo',
    heroTitle: 'Tu sonrisa,',
    heroAccent: 'en manos expertas',
    heroDescription:
      'Prevención, estética y rehabilitación bucal con tecnología moderna y un equipo que te acompaña en cada etapa. Reservá tu turno online en menos de un minuto.',
    specialtiesTitle: 'Especialidades y tratamientos',
    specialtiesDescription:
      'Protocolos clínicos actualizados, materiales de primera calidad y planes de tratamiento claros desde la primera visita.',
    treatments: [
      {
        id: 'odo-consulta',
        name: 'Consulta y Diagnóstico',
        duration: 30,
        description: 'Evaluación clínica completa, radiografía panorámica y plan de tratamiento personalizado.',
        icon: 'stethoscope',
      },
      {
        id: 'odo-limpieza',
        name: 'Limpieza y Profilaxis',
        duration: 45,
        description: 'Eliminación de placa y cálculo con ultrasonido, pulido e indicaciones de higiene bucal.',
        icon: 'sparkles',
      },
      {
        id: 'odo-ortodoncia',
        name: 'Ortodoncia y Alineadores',
        duration: 45,
        description: 'Corrección de la posición dental con brackets tradicionales o alineadores invisibles.',
        icon: 'smile',
      },
      {
        id: 'odo-implantes',
        name: 'Implantología Dental',
        duration: 60,
        description: 'Reemplazo de piezas perdidas con implantes de titanio y coronas de alta estética.',
        icon: 'shield',
      },
      {
        id: 'odo-estetica',
        name: 'Estética Dental',
        duration: 60,
        description: 'Blanqueamiento, carillas de porcelana y diseño de sonrisa conservador.',
        icon: 'sun',
      },
      {
        id: 'odo-endodoncia',
        name: 'Endodoncia',
        duration: 60,
        description: 'Tratamiento de conductos con técnica rotatoria para conservar tu pieza dental.',
        icon: 'heart',
      },
    ],
    professionals: [
      {
        id: 'odo-prof-1',
        name: 'Dra. Carolina Méndez',
        specialty: 'Odontología General · Estética Dental',
        license: 'Mat. Nac. 58.421',
        initials: 'CM',
      },
      {
        id: 'odo-prof-2',
        name: 'Dr. Martín Ferreyra',
        specialty: 'Implantología · Cirugía Oral',
        license: 'Mat. Nac. 61.904',
        initials: 'MF',
      },
      {
        id: 'odo-prof-3',
        name: 'Dra. Lucía Brizuela',
        specialty: 'Ortodoncia · Odontopediatría',
        license: 'Mat. Nac. 64.118',
        initials: 'LB',
      },
    ],
    insurances: ['OSDE', 'Swiss Medical', 'IOMA', 'Galeno', 'Medife', 'Omint', 'Federada Salud', 'Particular'],
    insuranceNote: 'Verificamos coberturas y reintegros antes de tu visita. Consultanos por tu plan específico.',
  },
  kinesiologia: {
    id: 'kinesiologia',
    label: 'Kinesiología y Rehabilitación',
    shortLabel: 'Kinesiología',
    centerName: 'Centro de Kinesiología Movimiento',
    address: 'Calle 14 N° 1876 · La Plata, Buenos Aires',
    whatsapp: '5492215554321',
    heroBadge: 'Kinesiología · Rehabilitación · Rendimiento',
    heroTitle: 'Recuperá tu',
    heroAccent: 'movimiento con confianza',
    heroDescription:
      'Tratamientos individualizados para lesiones, postoperatorios y dolor crónico. Un equipo de kinesiólogos matriculados que diseña tu plan de recuperación paso a paso.',
    specialtiesTitle: 'Áreas de tratamiento',
    specialtiesDescription:
      'Evaluación funcional, técnicas manuales y ejercicio terapéutico adaptado a cada objetivo y etapa.',
    treatments: [
      {
        id: 'kin-consulta',
        name: 'Evaluación Kinesiológica',
        duration: 45,
        description: 'Estudio postural, rango articular y plan de rehabilitación según tu diagnóstico.',
        icon: 'activity',
      },
      {
        id: 'kin-rehab',
        name: 'Rehabilitación Deportiva',
        duration: 45,
        description: 'Recuperación de lesiones musculares y articulares con carga progresiva.',
        icon: 'zap',
      },
      {
        id: 'kin-postura',
        name: 'Terapia Postural y Dolor',
        duration: 45,
        description: 'Alivio de cervicalgia, lumbalgia y tensiones mediante terapia manual.',
        icon: 'bone',
      },
      {
        id: 'kin-postop',
        name: 'Kinesiología Postoperatoria',
        duration: 40,
        description: 'Acompañamiento tras cirugías ortopédicas con protocolos médicos supervisados.',
        icon: 'heart',
      },
      {
        id: 'kin-fisio',
        name: 'Fisioterapia y Electrostimulación',
        duration: 30,
        description: 'TENS, ultrasonido y técnicas complementarias para acelerar la recuperación.',
        icon: 'flame',
      },
      {
        id: 'kin-pediatria',
        name: 'Kinesiología Pediátrica',
        duration: 45,
        description: 'Estimulación motora y corrección postural en niños y adolescentes.',
        icon: 'leaf',
      },
    ],
    professionals: [
      {
        id: 'kin-prof-1',
        name: 'Lic. Santiago Rivas',
        specialty: 'Kinesiología Deportiva · Terapia Manual',
        license: 'Mat. Prov. 12.847',
        initials: 'SR',
      },
      {
        id: 'kin-prof-2',
        name: 'Lic. Valeria Sosa',
        specialty: 'Rehabilitación Postoperatoria · Dolor Crónico',
        license: 'Mat. Prov. 14.203',
        initials: 'VS',
      },
      {
        id: 'kin-prof-3',
        name: 'Lic. Nicolás Pereyra',
        specialty: 'Kinesiología Pediátrica · Posturología',
        license: 'Mat. Prov. 15.690',
        initials: 'NP',
      },
    ],
    insurances: ['OSDE', 'Swiss Medical', 'IOMA', 'Galeno', 'Medife', 'OMINT', 'IPS', 'Particular'],
    insuranceNote: 'Trabajamos con obras sociales y prepagas. Confirmá la autorización de tu sesión al reservar.',
  },
  estetica: {
    id: 'estetica',
    label: 'Centro de Estética',
    shortLabel: 'Estética',
    centerName: 'Studio Estética & Bienestar',
    address: 'Av. Córdoba 3480 · Palermo, CABA',
    whatsapp: '5491144556677',
    heroBadge: 'Estética profesional · Cuidado personalizado',
    heroTitle: 'Realzá tu',
    heroAccent: 'belleza natural',
    heroDescription:
      'Tratamientos faciales y corporales con productos dermatológicos y equipamiento de última generación. Reservá tu sesión online y elegí el profesional que prefieras.',
    specialtiesTitle: 'Tratamientos y servicios',
    specialtiesDescription:
      'Protocolos personalizados, higiene rigurosa y resultados progresivos pensados para cuidar tu piel y tu bienestar.',
    treatments: [
      {
        id: 'est-consulta',
        name: 'Diagnóstico Facial',
        duration: 30,
        description: 'Análisis de piel, historial y diseño de un plan de cuidado a medida.',
        icon: 'scan',
      },
      {
        id: 'est-limpieza',
        name: 'Limpieza Facial Profunda',
        duration: 60,
        description: 'Exfoliación, extracción controlada, máscara e hidratación profesional.',
        icon: 'droplets',
      },
      {
        id: 'est-rejuvenecimiento',
        name: 'Rejuvenecimiento Facial',
        duration: 60,
        description: 'Radiofrecuencia y activos reafirmantes para mejorar la textura y el tono.',
        icon: 'sparkles',
      },
      {
        id: 'est-corporal',
        name: 'Tratamiento Corporal',
        duration: 50,
        description: 'Drenaje linfático, modelado y cuidado de la piel corporal.',
        icon: 'flame',
      },
      {
        id: 'est-depilacion',
        name: 'Depilación Láser',
        duration: 40,
        description: 'Sesiones con láser diodo y protocolo seguro según tu fototipo.',
        icon: 'zap',
      },
      {
        id: 'est-manicuria',
        name: 'Manicura y Pedicura Spa',
        duration: 45,
        description: 'Cuidado completo, hidratación y acabado impecable con productos premium.',
        icon: 'scissors',
      },
    ],
    professionals: [
      {
        id: 'est-prof-1',
        name: 'Sofía Delgado',
        specialty: 'Cosmetología · Tratamientos Faciales',
        license: 'Mat. 24.118 · Cosmetóloga',
        initials: 'SD',
      },
      {
        id: 'est-prof-2',
        name: 'Camila Lombardi',
        specialty: 'Dermatología Estética · Láser',
        license: 'Mat. Nac. 132.604 · Médica',
        initials: 'CL',
      },
      {
        id: 'est-prof-3',
        name: 'Valentina Ríos',
        specialty: 'Estética Corporal · Spa',
        license: 'Cert. Prof. 08.542',
        initials: 'VR',
      },
    ],
    insurances: ['Particular', 'OSDE', 'Swiss Medical', 'Galeno', 'Medife', 'Beneficios Bancarios', 'Canje de Puntos'],
    insuranceNote: 'Consultá descuentos por plan, beneficios bancarios y paquetes de sesiones.',
  },
}

export const PRESET_LIST: Preset[] = [PRESETS.odontologia, PRESETS.kinesiologia, PRESETS.estetica]

export const TIME_SLOTS = Array.from({ length: 18 }, (_, index) => {
  const totalMinutes = 9 * 60 + index * 30
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
})
