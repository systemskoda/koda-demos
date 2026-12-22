import type { Booking, BookingStatus, SearchParams, SiteConfig } from './types';

export const STORAGE_KEYS = {
  config: 'koda_demo_config',
  bookings: 'koda_demo_bookings',
};

export const DEFAULT_CONFIG: SiteConfig = {
  complexName: 'Cabañas del Valle',
  destination: 'Sierra de la Ventana, Buenos Aires',
  whatsapp: '5492914123456',
  baseRate: 85000,
};

export function formatARS(value: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDateLong(iso: string): string {
  if (!iso) return '-';
  const d = parseDate(iso);
  return new Intl.DateTimeFormat('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}

export function formatDateShort(iso: string): string {
  if (!iso) return '-';
  const d = parseDate(iso);
  return new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: '2-digit' }).format(d);
}

export function parseDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(iso: string, days: number): string {
  const d = parseDate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function diffNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;
  const a = parseDate(checkIn);
  const b = parseDate(checkOut);
  const ms = b.getTime() - a.getTime();
  const nights = Math.round(ms / (1000 * 60 * 60 * 24));
  return nights > 0 ? nights : 0;
}

export function isBefore(a: string, b: string): boolean {
  return parseDate(a).getTime() < parseDate(b).getTime();
}

export function isBeforeOrEqual(a: string, b: string): boolean {
  return parseDate(a).getTime() <= parseDate(b).getTime();
}

export function rangesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  // Treat end as exclusive (checkout day)
  return parseDate(aStart) < parseDate(bEnd) && parseDate(bStart) < parseDate(aEnd);
}

export function isRangeAvailable(
  unitId: string,
  checkIn: string,
  checkOut: string,
  bookings: Booking[],
  ignoreBookingId?: string,
): boolean {
  if (!checkIn || !checkOut || !isBefore(checkIn, checkOut)) return false;
  return !bookings.some((b) => {
    if (b.unitId !== unitId) return false;
    if (b.status === 'cancelled') return false;
    if (ignoreBookingId && b.id === ignoreBookingId) return false;
    return rangesOverlap(checkIn, checkOut, b.checkIn, b.checkOut);
  });
}

export function getBlockedDatesForUnit(unitId: string, bookings: Booking[]): string[] {
  const dates: string[] = [];
  bookings
    .filter((b) => b.unitId === unitId && b.status !== 'cancelled')
    .forEach((b) => {
      let cur = b.checkIn;
      while (isBefore(cur, b.checkOut)) {
        dates.push(cur);
        cur = addDays(cur, 1);
      }
    });
  return Array.from(new Set(dates)).sort();
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function uid(): string {
  return `b_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function nightsLabel(n: number): string {
  return n === 1 ? '1 noche' : `${n} noches`;
}

export function statusLabel(s: BookingStatus): string {
  const map: Record<BookingStatus, string> = {
    pending: 'Pendiente',
    confirmed: 'Confirmada',
    blocked: 'Bloqueada',
    cancelled: 'Cancelada',
  };
  return map[s];
}

export function statusColor(s: BookingStatus): string {
  const map: Record<BookingStatus, string> = {
    pending: 'bg-amber-100 text-amber-800 border-amber-200',
    confirmed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    blocked: 'bg-stone-200 text-stone-700 border-stone-300',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
  };
  return map[s];
}

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJSON<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export function monthMatrix(year: number, month: number): (Date | null)[][] {
  // month 0-indexed
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startDay = (first.getDay() + 6) % 7; // Monday=0
  const cells: (Date | null)[] = [];
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let d = 1; d <= last.getDate(); d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export function monthLabel(year: number, month: number): string {
  return new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric' }).format(
    new Date(year, month, 1),
  );
}

export function defaultSearch(): SearchParams {
  const checkIn = addDays(todayISO(), 7);
  const checkOut = addDays(checkIn, 2);
  return { checkIn, checkOut, adults: 2, children: 0 };
}

export function buildBookingMessage(params: {
  config: SiteConfig;
  unitName: string;
  guestName: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  nights: number;
  total: number;
  deposit: number;
  notes: string;
}): string {
  const {
    config,
    unitName,
    guestName,
    guestPhone,
    checkIn,
    checkOut,
    guests,
    nights,
    total,
    deposit,
    notes,
  } = params;
  return [
    `Hola ${config.complexName}! Quisiera solicitar una reserva.`,
    '',
    `*Alojamiento:* ${unitName}`,
    `*Check-in:* ${formatDateLong(checkIn)}`,
    `*Check-out:* ${formatDateLong(checkOut)} (${nightsLabel(nights)})`,
    `*Huéspedes:* ${guests}`,
    `*Tarifa estimada:* ${formatARS(total)}`,
    `*Seña (30%):* ${formatARS(deposit)}`,
    '',
    `*Nombre:* ${guestName}`,
    `*Teléfono:* ${guestPhone}`,
    notes ? `*Comentarios:* ${notes}` : '',
    '',
    'Enviado desde la web. ¿Tienen disponibilidad? Gracias!',
  ]
    .filter((l) => l !== '')
    .join('\n');
}
