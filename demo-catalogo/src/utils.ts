export function formatARS(value: number): string {
  return value.toLocaleString('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  })
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10)
}

export function normalizePhone(phone: string): string {
  return phone.replace(/[^0-9]/g, '')
}
