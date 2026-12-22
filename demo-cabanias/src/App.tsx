import { useEffect, useMemo, useState } from 'react';
import {
  MapPin,
  Phone,
  Calendar,
  Users,
  Wifi,
  Flame,
  Waves,
  Car,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
  MessageCircle,
  Mountain,
  Clock,
  Star,
  ShieldCheck,
  Settings,
  BedDouble,
  TreePine,
  Coffee,
  Tv,
  CalendarDays,
  Lock,
  Trash2,
  Plus,
  Menu,
  BadgePercent,
  Home,
} from 'lucide-react';
import { UNITS, FAQS, ATTRACTIONS } from './data';
import type { Booking, SearchParams, SiteConfig, Unit } from './types';
import {
  DEFAULT_CONFIG,
  STORAGE_KEYS,
  addDays,
  buildBookingMessage,
  buildWhatsAppLink,
  defaultSearch,
  diffNights,
  formatARS,
  formatDateLong,
  formatDateShort,
  getBlockedDatesForUnit,
  isBefore,
  isRangeAvailable,
  loadJSON,
  monthLabel,
  monthMatrix,
  nightsLabel,
  saveJSON,
  statusColor,
  statusLabel,
  todayISO,
  toISODate,
  uid,
} from './utils';

/* ---------- Seed demo bookings ---------- */
function seedBookings(): Booking[] {
  const t = todayISO();
  return [
    {
      id: uid(),
      unitId: 'mirador',
      guestName: 'María González',
      guestPhone: '2914556677',
      guestEmail: 'maria@mail.com',
      checkIn: addDays(t, 5),
      checkOut: addDays(t, 8),
      guests: 4,
      total: 85000 * 1.45 * 3,
      deposit: 85000 * 1.45 * 3 * 0.3,
      notes: 'Llegamos tarde, aprox 20hs.',
      status: 'confirmed',
      createdAt: new Date().toISOString(),
      source: 'web',
    },
    {
      id: uid(),
      unitId: 'bosque',
      guestName: 'Juan Pérez',
      guestPhone: '2914443322',
      guestEmail: '',
      checkIn: addDays(t, 2),
      checkOut: addDays(t, 4),
      guests: 2,
      total: 85000 * 2,
      deposit: 85000 * 2 * 0.3,
      notes: '',
      status: 'pending',
      createdAt: new Date().toISOString(),
      source: 'web',
    },
    {
      id: uid(),
      unitId: 'suite',
      guestName: 'Bloqueo mantenimiento',
      guestPhone: '-',
      guestEmail: '',
      checkIn: addDays(t, 10),
      checkOut: addDays(t, 12),
      guests: 0,
      total: 0,
      deposit: 0,
      notes: 'Pintura',
      status: 'blocked',
      createdAt: new Date().toISOString(),
      source: 'admin',
    },
  ];
}

/* ---------- Icon helper for amenities ---------- */
function amenityIcon(label: string) {
  const l = label.toLowerCase();
  if (l.includes('wi-fi') || l.includes('wifi')) return <Wifi className="w-4 h-4" />;
  if (l.includes('parrilla')) return <Flame className="w-4 h-4" />;
  if (l.includes('pileta') || l.includes('jacuzzi')) return <Waves className="w-4 h-4" />;
  if (l.includes('cochera')) return <Car className="w-4 h-4" />;
  if (l.includes('desayuno')) return <Coffee className="w-4 h-4" />;
  if (l.includes('tv')) return <Tv className="w-4 h-4" />;
  if (l.includes('deck') || l.includes('balcón')) return <TreePine className="w-4 h-4" />;
  return <CheckCircle2 className="w-4 h-4" />;
}

/* ---------- Calendar component ---------- */
function AvailabilityCalendar({
  unitId,
  bookings,
  checkIn,
  checkOut,
  onPick,
}: {
  unitId: string;
  bookings: Booking[];
  checkIn: string;
  checkOut: string;
  onPick: (date: string) => void;
}) {
  const today = todayISO();
  const base = checkIn ? new Date(checkIn + 'T00:00:00') : new Date();
  const [viewYear, setViewYear] = useState(base.getFullYear());
  const [viewMonth, setViewMonth] = useState(base.getMonth());

  const blocked = useMemo(() => new Set(getBlockedDatesForUnit(unitId, bookings)), [unitId, bookings]);
  const weeks = useMemo(() => monthMatrix(viewYear, viewMonth), [viewYear, viewMonth]);
  const weekDays = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else setViewMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else setViewMonth((m) => m + 1);
  };

  const inRange = (iso: string) => {
    if (!checkIn || !checkOut) return false;
    return iso >= checkIn && iso < checkOut;
  };

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-stone-100 text-stone-600" aria-label="Mes anterior">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="font-semibold text-stone-800 capitalize">{monthLabel(viewYear, viewMonth)}</div>
        <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-stone-100 text-stone-600" aria-label="Mes siguiente">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-stone-500 mb-1">
        {weekDays.map((d) => (
          <div key={d} className="py-1 font-medium">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {weeks.flat().map((date, i) => {
          if (!date) return <div key={`e-${i}`} className="h-9" />;
          const iso = toISODate(date);
          const isPast = iso < today;
          const isBlocked = blocked.has(iso);
          const isSelectedStart = iso === checkIn;
          const isSelectedEnd = iso === checkOut;
          const isInRange = inRange(iso);
          const disabled = isPast || isBlocked;

          let cls =
            'h-9 w-full rounded-lg text-sm flex items-center justify-center transition-colors relative ';
          if (disabled) cls += 'text-stone-300 cursor-not-allowed ';
          else cls += 'hover:bg-brand-50 text-stone-700 cursor-pointer ';
          if (isBlocked && !isPast) cls += '!text-red-300 bg-red-50/50 line-through ';
          if (isInRange) cls += 'bg-brand-100 !text-brand-800 rounded-none ';
          if (isSelectedStart || isSelectedEnd)
            cls += '!bg-brand-600 !text-white font-semibold hover:!bg-brand-700 ';
          if (isSelectedStart && checkOut) cls += 'rounded-l-lg ';
          if (isSelectedEnd && checkIn) cls += 'rounded-r-lg ';

          return (
            <button
              key={iso}
              disabled={disabled}
              onClick={() => onPick(iso)}
              className={cls}
              title={isBlocked ? 'No disponible' : iso}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-4 text-xs text-stone-500">
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-brand-600 inline-block" />Seleccionado</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-red-100 border border-red-200 inline-block" />Ocupado</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-stone-100 border border-stone-200 inline-block" />Disponible</span>
      </div>
    </div>
  );
}

/* ---------- Unit gallery ---------- */
function UnitGallery({ unit, available }: { unit: Unit; available: boolean }) {
  const [idx, setIdx] = useState(0);
  const imgs = unit.images;
  const next = () => setIdx((i) => (i + 1) % imgs.length);
  const prev = () => setIdx((i) => (i - 1 + imgs.length) % imgs.length);
  return (
    <div className="relative aspect-[4/3] overflow-hidden group">
      <img src={imgs[idx]} alt={unit.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
      {unit.highlight && (
        <span className="absolute top-4 left-4 bg-white/95 text-stone-800 text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm">
          {unit.highlight}
        </span>
      )}
      <span className={`absolute top-4 right-4 text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm ${available ? 'bg-emerald-500 text-white' : 'bg-stone-800/80 text-white'}`}>
        {available ? 'Disponible' : 'Consultar fechas'}
      </span>
      {imgs.length > 1 && (
        <>
          <button onClick={(e) => { e.stopPropagation(); prev(); }} className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-stone-700 flex items-center justify-center shadow opacity-0 group-hover:opacity-100 transition-opacity" aria-label="Foto anterior">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); next(); }} className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-stone-700 flex items-center justify-center shadow opacity-0 group-hover:opacity-100 transition-opacity" aria-label="Foto siguiente">
            <ChevronRight className="w-4 h-4" />
          </button>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
            {imgs.map((_, i) => (
              <button key={i} onClick={() => setIdx(i)} className={`w-1.5 h-1.5 rounded-full ${i === idx ? 'bg-white' : 'bg-white/50'}`} aria-label={`Foto ${i + 1}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- FAQ item ---------- */
function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-stone-50 transition-colors"
      >
        <span className="font-medium text-stone-800">{q}</span>
        <ChevronRight className={`w-4 h-4 text-stone-400 transition-transform flex-shrink-0 ${open ? 'rotate-90' : ''}`} />
      </button>
      {open && <div className="px-5 pb-4 text-sm text-stone-600 leading-relaxed border-t border-stone-100 pt-3">{a}</div>}
    </div>
  );
}

/* ---------- Main App ---------- */
function readConfigFromURL(): Partial<SiteConfig> {
  if (typeof window === 'undefined') return {};
  const p = new URLSearchParams(window.location.search);
  const patch: Partial<SiteConfig> = {};
  const nombre = p.get('nombre')?.trim();
  const ubicacion = p.get('ubicacion')?.trim();
  const wa = p.get('wa')?.replace(/\D/g, '');
  if (nombre) patch.complexName = nombre;
  if (ubicacion) patch.destination = ubicacion;
  if (wa) patch.whatsapp = wa;
  return patch;
}

function hasAdminParam(): boolean {
  if (typeof window === 'undefined') return false;
  const p = new URLSearchParams(window.location.search);
  return p.get('admin') === '1';
}

export default function App() {
  const [config, setConfig] = useState<SiteConfig>(() => {
    const base = loadJSON(STORAGE_KEYS.config, DEFAULT_CONFIG);
    const fromUrl = readConfigFromURL();
    return Object.keys(fromUrl).length ? { ...base, ...fromUrl } : base;
  });
  const [bookings, setBookings] = useState<Booking[]>(() => {
    const stored = loadJSON<Booking[] | null>(STORAGE_KEYS.bookings, null);
    return stored && stored.length > 0 ? stored : seedBookings();
  });
  const [search, setSearch] = useState<SearchParams>(defaultSearch());
  const [activeUnitId, setActiveUnitId] = useState<string>(UNITS[1].id);
  const [showConfig, setShowConfig] = useState(false);
  const [adminView, setAdminView] = useState(false);
  const [adminMode, setAdminMode] = useState<boolean>(() => hasAdminParam());
  const [mobileNav, setMobileNav] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Reservation form state
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formOk, setFormOk] = useState<string | null>(null);

  // Admin form
  const [adminUnit, setAdminUnit] = useState(UNITS[0].id);
  const [adminFrom, setAdminFrom] = useState(todayISO());
  const [adminTo, setAdminTo] = useState(addDays(todayISO(), 2));
  const [adminGuest, setAdminGuest] = useState('');
  const [adminStatus, setAdminStatus] = useState<Booking['status']>('blocked');

  useEffect(() => { saveJSON(STORAGE_KEYS.config, config); }, [config]);
  useEffect(() => { saveJSON(STORAGE_KEYS.bookings, bookings); }, [bookings]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setAdminMode((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    document.title = `${config.complexName} | Sitio Web`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', `${config.complexName} en ${config.destination}. Reservá directo sin comisiones.`);
  }, [config.complexName, config.destination]);

  const activeUnit = UNITS.find((u) => u.id === activeUnitId) || UNITS[0];
  const nights = diffNights(search.checkIn, search.checkOut);
  const nightlyRate = Math.round(config.baseRate * activeUnit.priceMultiplier);
  const total = nights * nightlyRate;
  const deposit = Math.round(total * 0.3);

  const availabilityByUnit = useMemo(() => {
    const map: Record<string, boolean> = {};
    UNITS.forEach((u) => {
      map[u.id] = isRangeAvailable(u.id, search.checkIn, search.checkOut, bookings);
    });
    return map;
  }, [search.checkIn, search.checkOut, bookings]);

  const isActiveAvailable = availabilityByUnit[activeUnitId];

  const handlePickDate = (iso: string) => {
    // Smart range picking
    if (!search.checkIn || (search.checkIn && search.checkOut)) {
      setSearch((s) => ({ ...s, checkIn: iso, checkOut: '' }));
      return;
    }
    // has checkIn but no checkOut
    if (iso <= search.checkIn) {
      setSearch((s) => ({ ...s, checkIn: iso, checkOut: '' }));
      return;
    }
    // set checkOut, but validate range
    const ok = isRangeAvailable(activeUnitId, search.checkIn, iso, bookings);
    if (!ok) {
      setNotice('El rango seleccionado incluye fechas ocupadas. Elegí otro rango.');
      setTimeout(() => setNotice(null), 3500);
      setSearch((s) => ({ ...s, checkIn: iso, checkOut: '' }));
      return;
    }
    setSearch((s) => ({ ...s, checkOut: iso }));
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setMobileNav(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.checkOut && isBefore(search.checkOut, search.checkIn)) {
      setNotice('La fecha de salida debe ser posterior al check-in.');
      return;
    }
    scrollTo('unidades');
  };

  const openWhatsAppGeneral = () => {
    const msg = `Hola ${config.complexName}! Quisiera consultar disponibilidad en ${config.destination}.`;
    window.open(buildWhatsAppLink(config.whatsapp, msg), '_blank');
  };

  const handleReservation = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormOk(null);
    if (!guestName.trim()) return setFormError('Ingresá tu nombre completo.');
    if (!guestPhone.trim()) return setFormError('Ingresá un teléfono de contacto.');
    if (!search.checkIn || !search.checkOut) return setFormError('Seleccioná fechas de check-in y check-out.');
    if (nights <= 0) return setFormError('La fecha de salida debe ser posterior al check-in.');
    if (search.adults + search.children > activeUnit.maxGuests)
      return setFormError(`La ${activeUnit.name} admite hasta ${activeUnit.maxGuests} personas.`);
    if (!isRangeAvailable(activeUnitId, search.checkIn, search.checkOut, bookings))
      return setFormError('Esas fechas ya no están disponibles para esta unidad. Elegí otro rango.');

    const booking: Booking = {
      id: uid(),
      unitId: activeUnitId,
      guestName: guestName.trim(),
      guestPhone: guestPhone.trim(),
      guestEmail: guestEmail.trim(),
      checkIn: search.checkIn,
      checkOut: search.checkOut,
      guests: search.adults + search.children,
      total,
      deposit,
      notes: notes.trim(),
      status: 'pending',
      createdAt: new Date().toISOString(),
      source: 'web',
    };
    setBookings((prev) => [...prev, booking]);

    const message = buildBookingMessage({
      config,
      unitName: activeUnit.name,
      guestName: booking.guestName,
      guestPhone: booking.guestPhone,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      guests: booking.guests,
      nights,
      total,
      deposit,
      notes: booking.notes,
    });
    setFormOk('Solicitud registrada. Te abrimos WhatsApp para confirmarla con el alojamiento.');
    window.open(buildWhatsAppLink(config.whatsapp, message), '_blank');
    setGuestName('');
    setGuestPhone('');
    setGuestEmail('');
    setNotes('');
  };

  const handleAdminAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminFrom || !adminTo || !isBefore(adminFrom, adminTo)) {
      alert('Rango de fechas inválido.');
      return;
    }
    if (adminStatus !== 'blocked' && !adminGuest.trim()) {
      alert('Ingresá el nombre del huésped.');
      return;
    }
    const unit = UNITS.find((u) => u.id === adminUnit)!;
    const n = diffNights(adminFrom, adminTo);
    const t = Math.round(config.baseRate * unit.priceMultiplier * n);
    const b: Booking = {
      id: uid(),
      unitId: adminUnit,
      guestName: adminStatus === 'blocked' ? (adminGuest.trim() || 'Bloqueo') : adminGuest.trim(),
      guestPhone: '-',
      guestEmail: '',
      checkIn: adminFrom,
      checkOut: adminTo,
      guests: 0,
      total: adminStatus === 'blocked' ? 0 : t,
      deposit: adminStatus === 'blocked' ? 0 : Math.round(t * 0.3),
      notes: '',
      status: adminStatus,
      createdAt: new Date().toISOString(),
      source: 'admin',
    };
    // allow block even if overlap? better prevent overlap
    if (!isRangeAvailable(adminUnit, adminFrom, adminTo, bookings)) {
      alert('El rango se superpone con otra reserva/bloqueo.');
      return;
    }
    setBookings((prev) => [...prev, b]);
    setAdminGuest('');
  };

  const updateBookingStatus = (id: string, status: Booking['status']) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
  };
  const deleteBooking = (id: string) => {
    if (confirm('¿Eliminar este registro?')) setBookings((prev) => prev.filter((b) => b.id !== id));
  };

  const resetDemo = () => {
    if (confirm('Esto restablece la configuración y las reservas de demo. ¿Continuar?')) {
      setConfig(DEFAULT_CONFIG);
      setBookings(seedBookings());
      localStorage.removeItem(STORAGE_KEYS.config);
      localStorage.removeItem(STORAGE_KEYS.bookings);
    }
  };

  const navItems = [
    { label: 'Cabañas', id: 'unidades' },
    { label: 'Experiencia', id: 'experiencia' },
    { label: 'Ubicación', id: 'ubicacion' },
    { label: 'Preguntas', id: 'faq' },
  ];

  return (
    <div className="min-h-screen bg-sand-50 text-stone-800 font-sans">
      {/* Top bar */}
      <div className="bg-brand-900 text-brand-100 text-sm">
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-4">
          <p className="flex items-center gap-2">
            <BadgePercent className="w-4 h-4 text-brand-300" />
            <span><span className="font-semibold text-white">Reservá directo</span> y ahorrá comisiones de plataforma</span>
          </p>
          <a href={`tel:+${config.whatsapp}`} className="hidden sm:flex items-center gap-2 hover:text-white">
            <Phone className="w-4 h-4" /> +{config.whatsapp}
          </a>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-stone-200/70">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <button onClick={() => scrollTo('inicio')} className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-brand-700 text-white flex items-center justify-center shadow-sm group-hover:bg-brand-800 transition-colors">
              <Mountain className="w-5 h-5" />
            </div>
            <div className="leading-tight text-left">
              <div className="font-serif text-lg font-bold text-stone-900 tracking-tight">{config.complexName}</div>
              <div className="text-xs text-stone-500 flex items-center gap-1"><MapPin className="w-3 h-3" />{config.destination}</div>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600">
            {navItems.map((n) => (
              <button key={n.id} onClick={() => scrollTo(n.id)} className="hover:text-brand-700 transition-colors">
                {n.label}
              </button>
            ))}
            {adminMode && (
              <button
                onClick={() => { setAdminView((v) => !v); setTimeout(() => scrollTo('gestion'), 100); }}
                className={`hover:text-brand-700 transition-colors ${adminView ? 'text-brand-700' : ''}`}
              >
                Gestión
              </button>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={openWhatsAppGeneral}
              className="hidden sm:inline-flex items-center gap-2 bg-brand-700 hover:bg-brand-800 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              Consultar
            </button>
            <button onClick={() => setMobileNav((v) => !v)} className="md:hidden p-2 rounded-lg hover:bg-stone-100 text-stone-700">
              {mobileNav ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {mobileNav && (
          <div className="md:hidden border-t border-stone-100 bg-white px-4 py-3 space-y-1">
            {navItems.map((n) => (
              <button key={n.id} onClick={() => scrollTo(n.id)} className="block w-full text-left px-3 py-2 rounded-lg hover:bg-stone-50 text-stone-700">
                {n.label}
              </button>
            ))}
            {adminMode && (
              <button
                onClick={() => { setAdminView(true); scrollTo('gestion'); }}
                className="block w-full text-left px-3 py-2 rounded-lg hover:bg-stone-50 text-stone-700"
              >
                Gestión (Demo)
              </button>
            )}
            <button onClick={openWhatsAppGeneral} className="mt-2 w-full inline-flex items-center justify-center gap-2 bg-brand-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold">
              <MessageCircle className="w-4 h-4" /> Consultar por WhatsApp
            </button>
          </div>
        )}
      </header>

      {/* Hero */}
      <section id="inicio" className="relative min-h-[78vh] flex items-end">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?q=80&w=1920&auto=format&fit=crop"
            alt="Paisaje de sierras y naturaleza"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/35 to-black/20" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 pt-28 pb-10 w-full">
          <div className="max-w-2xl mb-8">
            <p className="inline-flex items-center gap-2 text-brand-100 bg-white/10 backdrop-blur px-3 py-1.5 rounded-full text-sm mb-5 border border-white/20">
              <MapPin className="w-4 h-4" /> {config.destination}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight text-balance">
              Desconectá. <span className="text-brand-200">Respirá naturaleza.</span>
            </h1>
            <p className="mt-5 text-lg text-stone-100/90 max-w-xl leading-relaxed">
              Cabañas confortables en un entorno único. Reservá directo con nosotros y obtené el mejor precio, sin intermediarios.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-white/90">
              <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-brand-300" /> Mejor precio garantizado</span>
              <span className="flex items-center gap-2"><Star className="w-4 h-4 text-amber-300" /> Atención personalizada</span>
              <span className="flex items-center gap-2"><MessageCircle className="w-4 h-4 text-brand-300" /> Confirmación por WhatsApp</span>
            </div>
          </div>

          {/* Search widget */}
          <form onSubmit={handleSearchSubmit} className="bg-white rounded-2xl shadow-soft p-4 md:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end border border-white/60">
            <label className="block">
              <span className="text-xs font-semibold text-stone-600 uppercase tracking-wide flex items-center gap-1.5 mb-1.5"><Calendar className="w-3.5 h-3.5 text-brand-600" />Check-in</span>
              <input
                type="date"
                min={todayISO()}
                value={search.checkIn}
                onChange={(e) => setSearch((s) => ({ ...s, checkIn: e.target.value, checkOut: s.checkOut && s.checkOut <= e.target.value ? '' : s.checkOut }))}
                className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-stone-600 uppercase tracking-wide flex items-center gap-1.5 mb-1.5"><Calendar className="w-3.5 h-3.5 text-brand-600" />Check-out</span>
              <input
                type="date"
                min={search.checkIn ? addDays(search.checkIn, 1) : todayISO()}
                value={search.checkOut}
                onChange={(e) => setSearch((s) => ({ ...s, checkOut: e.target.value }))}
                className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-stone-600 uppercase tracking-wide flex items-center gap-1.5 mb-1.5"><Users className="w-3.5 h-3.5 text-brand-600" />Adultos</span>
              <select
                value={search.adults}
                onChange={(e) => setSearch((s) => ({ ...s, adults: Number(e.target.value) }))}
                className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 bg-white"
              >
                {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} {n === 1 ? 'adulto' : 'adultos'}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-stone-600 uppercase tracking-wide flex items-center gap-1.5 mb-1.5"><Users className="w-3.5 h-3.5 text-brand-600" />Niños</span>
              <select
                value={search.children}
                onChange={(e) => setSearch((s) => ({ ...s, children: Number(e.target.value) }))}
                className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 bg-white"
              >
                {[0,1,2,3,4].map(n => <option key={n} value={n}>{n} {n === 1 ? 'niño' : 'niños'}</option>)}
              </select>
            </label>
            <button type="submit" className="w-full bg-brand-700 hover:bg-brand-800 text-white font-semibold py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm">
              <CalendarDays className="w-4 h-4" />
              Ver disponibilidad
            </button>
          </form>
          {notice && <p className="mt-3 text-sm text-amber-200 bg-black/30 inline-block px-3 py-1.5 rounded-lg">{notice}</p>}
        </div>
      </section>

      {/* Trust bar */}
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: <BadgePercent className="w-5 h-5" />, title: '0% comisiones', desc: 'Precio directo, sin intermediarios' },
            { icon: <ShieldCheck className="w-5 h-5" />, title: 'Reserva segura', desc: 'Confirmación directa con el complejo' },
            { icon: <MapPin className="w-5 h-5" />, title: 'Ubicación privilegiada', desc: 'Naturaleza y tranquilidad' },
            { icon: <MessageCircle className="w-5 h-5" />, title: 'Atención humana', desc: 'Te respondemos por WhatsApp' },
          ].map((f) => (
            <div key={f.title} className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center flex-shrink-0">{f.icon}</div>
              <div>
                <p className="font-semibold text-stone-800 text-sm">{f.title}</p>
                <p className="text-xs text-stone-500 mt-0.5">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Units */}
      <section id="unidades" className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="max-w-2xl mb-10">
            <p className="text-brand-700 font-semibold text-sm tracking-wide uppercase mb-2">Nuestras unidades</p>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-stone-900">Un espacio pensado para tu descanso</h2>
            <p className="mt-3 text-stone-600">Elegí la cabaña ideal para tu viaje. Todas incluyen equipamiento completo para que solo te preocupes por disfrutar.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {UNITS.map((unit) => {
              const available = availabilityByUnit[unit.id];
              const price = Math.round(config.baseRate * unit.priceMultiplier);
              const selected = activeUnitId === unit.id;
              return (
                <div key={unit.id} className={`bg-white rounded-2xl overflow-hidden border shadow-sm hover:shadow-soft transition-all duration-300 flex flex-col ${selected ? 'border-brand-400 ring-2 ring-brand-100' : 'border-stone-200'}`}>
                  <UnitGallery unit={unit} available={available} />
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-serif text-xl font-bold text-stone-900">{unit.name}</h3>
                        <p className="text-sm text-stone-500 mt-0.5 flex items-center gap-2">
                          <Users className="w-4 h-4" /> {unit.capacityLabel} · {unit.size}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-stone-600 mt-3 leading-relaxed">{unit.description}</p>
                    <div className="flex flex-wrap gap-2 mt-4">
                      {unit.amenities.slice(0, 4).map((a) => (
                        <span key={a} className="inline-flex items-center gap-1.5 text-xs bg-sand-100 text-stone-700 px-2.5 py-1 rounded-full">
                          {amenityIcon(a)} {a}
                        </span>
                      ))}
                      {unit.amenities.length > 4 && (
                        <span className="inline-flex items-center text-xs bg-sand-100 text-stone-500 px-2.5 py-1 rounded-full">
                          +{unit.amenities.length - 4}
                        </span>
                      )}
                    </div>
                    <div className="mt-5 pt-4 border-t border-stone-100 flex items-end justify-between gap-4">
                      <div>
                        <p className="text-xs text-stone-500">Tarifa por noche</p>
                        <p className="text-2xl font-bold text-brand-800">{formatARS(price)}</p>
                        <p className="text-[11px] text-stone-400">Impuestos incluidos</p>
                      </div>
                      <button
                        onClick={() => { setActiveUnitId(unit.id); scrollTo('reservar'); }}
                        className="bg-brand-700 hover:bg-brand-800 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors"
                      >
                        {selected ? 'Reservar esta' : 'Ver disponibilidad'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Booking engine */}
      <section id="reservar" className="py-16 md:py-20 bg-white border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="max-w-2xl mb-10">
            <p className="text-brand-700 font-semibold text-sm tracking-wide uppercase mb-2">Reserva directa</p>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-stone-900">Cotizá y reservá sin comisiones</h2>
            <p className="mt-3 text-stone-600">Elegí tus fechas en el calendario, completá tus datos y te confirmamos la disponibilidad por WhatsApp.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: calendar & unit picker */}
            <div className="lg:col-span-7 space-y-5">
              <div className="bg-sand-50 rounded-2xl border border-stone-200 p-5">
                <label className="block text-sm font-semibold text-stone-700 mb-2">Elegí la unidad</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {UNITS.map((u) => {
                    const available = availabilityByUnit[u.id];
                    const active = u.id === activeUnitId;
                    return (
                      <button
                        key={u.id}
                        onClick={() => setActiveUnitId(u.id)}
                        className={`text-left p-3 rounded-xl border transition-all ${active ? 'border-brand-500 bg-white ring-2 ring-brand-100' : 'border-stone-200 bg-white/60 hover:bg-white'}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm text-stone-800">{u.name}</span>
                          <span className={`w-2.5 h-2.5 rounded-full ${available ? 'bg-emerald-500' : 'bg-stone-300'}`} />
                        </div>
                        <p className="text-xs text-stone-500 mt-1">{u.capacityLabel}</p>
                        <p className="text-sm font-semibold text-brand-700 mt-1">{formatARS(Math.round(config.baseRate * u.priceMultiplier))}<span className="text-xs font-normal text-stone-400"> /noche</span></p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <h3 className="text-sm font-semibold text-stone-700 mb-2 flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-brand-600" /> Seleccioná tu estadía
                  </h3>
                  <AvailabilityCalendar
                    unitId={activeUnitId}
                    bookings={bookings}
                    checkIn={search.checkIn}
                    checkOut={search.checkOut}
                    onPick={handlePickDate}
                  />
                  <p className="text-xs text-stone-500 mt-2">Tip: hacé clic en la fecha de ingreso y luego en la de salida.</p>
                </div>

                <div className="bg-sand-50 rounded-2xl border border-stone-200 p-5">
                  <h3 className="font-semibold text-stone-800 mb-4">Resumen de tu estadía</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between gap-4"><span className="text-stone-500">Alojamiento</span><span className="font-medium text-stone-800 text-right">{activeUnit.name}</span></div>
                    <div className="flex justify-between gap-4"><span className="text-stone-500">Check-in</span><span className="font-medium text-stone-800">{search.checkIn ? formatDateLong(search.checkIn) : 'Seleccionar'}</span></div>
                    <div className="flex justify-between gap-4"><span className="text-stone-500">Check-out</span><span className="font-medium text-stone-800">{search.checkOut ? formatDateLong(search.checkOut) : 'Seleccionar'}</span></div>
                    <div className="flex justify-between gap-4"><span className="text-stone-500">Huéspedes</span><span className="font-medium text-stone-800">{search.adults + search.children} ({search.adults} ad. / {search.children} ni.)</span></div>
                    <div className="border-t border-stone-200 pt-3 flex justify-between gap-4"><span className="text-stone-500">Noches</span><span className="font-medium text-stone-800">{nights > 0 ? nightsLabel(nights) : '-'}</span></div>
                    <div className="flex justify-between gap-4"><span className="text-stone-500">Tarifa por noche</span><span className="font-medium text-stone-800">{formatARS(nightlyRate)}</span></div>
                    <div className="flex justify-between gap-4 text-base pt-1"><span className="font-semibold text-stone-800">Total estimado</span><span className="font-bold text-brand-800">{nights > 0 ? formatARS(total) : '-'}</span></div>
                    <div className="flex justify-between gap-4 bg-brand-50 -mx-2 px-2 py-2 rounded-lg">
                      <span className="text-brand-800 font-medium">Seña para confirmar (30%)</span>
                      <span className="font-bold text-brand-800">{nights > 0 ? formatARS(deposit) : '-'}</span>
                    </div>
                  </div>

                  <div className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                    <p className="text-sm font-semibold text-emerald-800 flex items-center gap-2">
                      <BadgePercent className="w-4 h-4" /> Mejor precio garantizado
                    </p>
                    <p className="text-xs text-emerald-700 mt-1">Reservando directo no pagás comisiones de plataforma. El mismo alojamiento, al mejor valor.</p>
                  </div>

                  <div className="mt-4">
                    {nights > 0 ? (
                      isActiveAvailable ? (
                        <p className="text-sm text-emerald-700 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> {activeUnit.name} disponible para esas fechas.</p>
                      ) : (
                        <p className="text-sm text-amber-700 flex items-center gap-2"><Clock className="w-4 h-4" /> Esa unidad no está disponible en ese rango. Probá otras fechas u otra cabaña.</p>
                      )
                    ) : (
                      <p className="text-sm text-stone-500">Seleccioná check-in y check-out para ver el total.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: form */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 sticky top-24">
                <h3 className="font-serif text-xl font-bold text-stone-900">Solicitar reserva</h3>
                <p className="text-sm text-stone-500 mt-1">Completá tus datos y te abrimos WhatsApp con el mensaje listo para enviar.</p>

                <form onSubmit={handleReservation} className="mt-5 space-y-4">
                  <label className="block">
                    <span className="text-sm font-medium text-stone-700">Nombre y apellido *</span>
                    <input
                      type="text"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                      placeholder="Ej: Ana García"
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-stone-700">Teléfono / WhatsApp *</span>
                    <input
                      type="tel"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                      placeholder="Ej: 291 4123456"
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-stone-700">Email (opcional)</span>
                    <input
                      type="email"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                      placeholder="tu@email.com"
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-stone-700">Comentarios (opcional)</span>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                      className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 resize-none"
                      placeholder="Hora estimada de llegada, consultas, etc."
                    />
                  </label>

                  {formError && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{formError}</p>}
                  {formOk && <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">{formOk}</p>}

                  <button
                    type="submit"
                    className="w-full bg-brand-700 hover:bg-brand-800 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Solicitar por WhatsApp
                  </button>
                  <p className="text-[11px] text-stone-400 text-center leading-relaxed">
                    Al enviar, se genera una solicitud en esta demo y se abre WhatsApp con el resumen. La reserva se confirma con el alojamiento.
                  </p>
                </form>

                <div className="mt-5 pt-5 border-t border-stone-100 flex items-center gap-3 text-sm text-stone-600">
                  <div className="w-10 h-10 rounded-full bg-sand-100 flex items-center justify-center text-brand-700">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-stone-500">¿Preferís llamar?</p>
                    <p className="font-medium text-stone-800">+{config.whatsapp}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Experience / Amenities */}
      <section id="experiencia" className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <div className="aspect-[4/5] rounded-2xl overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1505691938895-1758d7feb511?q=80&w=1200&auto=format&fit=crop"
                  alt="Interior acogedor de cabaña"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-2 md:-right-6 bg-white rounded-2xl shadow-soft p-5 border border-stone-100 max-w-[260px]">
                <p className="font-serif text-2xl font-bold text-brand-800">Todo lo que necesitás</p>
                <p className="text-sm text-stone-600 mt-1">Confort, naturaleza y detalles pensados para tu estadía.</p>
              </div>
            </div>
            <div>
              <p className="text-brand-700 font-semibold text-sm tracking-wide uppercase mb-2">La experiencia</p>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-stone-900">Un lugar para bajar un cambio</h2>
              <p className="mt-4 text-stone-600 leading-relaxed">
                Nuestro complejo está pensado para que disfrutes la naturaleza sin resignar confort. Cada cabaña cuenta con equipamiento completo y espacios privados para compartir momentos inolvidables.
              </p>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { icon: <Wifi className="w-5 h-5" />, title: 'Wi-Fi de fibra', desc: 'Conectividad estable en todo el predio.' },
                  { icon: <Flame className="w-5 h-5" />, title: 'Parrilla privada', desc: 'En cada unidad, con espacio al aire libre.' },
                  { icon: <Waves className="w-5 h-5" />, title: 'Pileta climatizada', desc: 'Temporada y descanso asegurado.' },
                  { icon: <Car className="w-5 h-5" />, title: 'Cochera cubierta', desc: 'Un espacio por cabaña dentro del predio.' },
                  { icon: <BedDouble className="w-5 h-5" />, title: 'Ropa blanca', desc: 'Sábanas y toallas incluidas.' },
                  { icon: <TreePine className="w-5 h-5" />, title: 'Entorno natural', desc: 'Jardín, silencio y vistas abiertas.' },
                ].map((item) => (
                  <div key={item.title} className="flex gap-3 p-3 rounded-xl hover:bg-white hover:shadow-sm transition-all">
                    <div className="w-10 h-10 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center flex-shrink-0">{item.icon}</div>
                    <div>
                      <p className="font-semibold text-stone-800 text-sm">{item.title}</p>
                      <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Location */}
      <section id="ubicacion" className="py-16 md:py-20 bg-stone-900 text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
            <div>
              <p className="text-brand-300 font-semibold text-sm tracking-wide uppercase mb-2">Ubicación</p>
              <h2 className="font-serif text-3xl md:text-4xl font-bold">Cerca de todo, lejos del ruido</h2>
              <p className="mt-4 text-stone-300 leading-relaxed">
                Estamos en {config.destination}, rodeados de sierras y naturaleza. Un punto ideal para descansar y recorrer los principales atractivos de la zona.
              </p>

              <div className="mt-8 space-y-4">
                {ATTRACTIONS.map((a) => (
                  <div key={a.name} className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-brand-300 flex-shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-white">{a.name} <span className="text-brand-300 font-normal text-sm">· {a.distance}</span></p>
                      <p className="text-sm text-stone-400">{a.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(config.destination)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-white text-stone-900 px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-brand-50 transition-colors"
                >
                  <MapPin className="w-4 h-4" /> Ver en Google Maps
                </a>
                <button onClick={openWhatsAppGeneral} className="inline-flex items-center gap-2 bg-brand-600 text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-brand-500 transition-colors">
                  <MessageCircle className="w-4 h-4" /> Cómo llegar
                </button>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-white/10 bg-stone-800 min-h-[420px] relative">
              <iframe
                title="Mapa"
                className="absolute inset-0 w-full h-full grayscale-[20%] contrast-[1.05]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://www.google.com/maps?q=${encodeURIComponent(config.destination)}&output=embed`}
              />
              <div className="absolute bottom-4 left-4 right-4 bg-stone-900/85 backdrop-blur rounded-xl p-4 border border-white/10">
                <p className="font-semibold flex items-center gap-2"><Home className="w-4 h-4 text-brand-300" /> {config.complexName}</p>
                <p className="text-sm text-stone-300 mt-1">{config.destination}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 md:py-20 bg-sand-50">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-brand-700 font-semibold text-sm tracking-wide uppercase mb-2">Preguntas frecuentes</p>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-stone-900">Todo lo que necesitás saber</h2>
            <p className="mt-3 text-stone-600">Si tenés otra consulta, escribinos por WhatsApp y te respondemos a la brevedad.</p>
          </div>
          <div className="space-y-3">
            {FAQS.map((item, i) => (
              <FaqItem key={i} q={item.q} a={item.a} />
            ))}
          </div>

          <div className="mt-10 bg-white rounded-2xl border border-stone-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center flex-shrink-0">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-stone-800">¿Tenés otra consulta?</p>
                <p className="text-sm text-stone-500">Estamos para ayudarte a planear tu estadía.</p>
              </div>
            </div>
            <button onClick={openWhatsAppGeneral} className="inline-flex items-center gap-2 bg-brand-700 hover:bg-brand-800 text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition-colors">
              Hablar por WhatsApp
            </button>
          </div>
        </div>
      </section>

      {/* Admin / Gestión */}
      {adminMode && adminView && (
        <section id="gestion" className="py-16 md:py-20 bg-white border-t border-stone-200">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-brand-700 font-semibold text-sm tracking-wide uppercase mb-2">Panel interno (demo)</p>
                <h2 className="font-serif text-3xl font-bold text-stone-900">Gestión de reservas</h2>
                <p className="mt-2 text-stone-600">Visualizá solicitudes, confirmalas o bloqueá fechas. Todo se guarda localmente en esta demo.</p>
              </div>
              <div className="flex gap-2">
                <button onClick={resetDemo} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-stone-300 text-stone-700 text-sm font-medium hover:bg-stone-50">
                  Restablecer demo
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1 bg-sand-50 rounded-2xl border border-stone-200 p-5 h-fit">
                <h3 className="font-semibold text-stone-800 mb-4 flex items-center gap-2"><Plus className="w-4 h-4 text-brand-700" /> Nueva reserva / bloqueo</h3>
                <form onSubmit={handleAdminAdd} className="space-y-3">
                  <label className="block">
                    <span className="text-sm text-stone-700">Unidad</span>
                    <select value={adminUnit} onChange={(e) => setAdminUnit(e.target.value)} className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white">
                      {UNITS.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="text-sm text-stone-700">Desde</span>
                      <input type="date" value={adminFrom} onChange={e => setAdminFrom(e.target.value)} className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm" />
                    </label>
                    <label className="block">
                      <span className="text-sm text-stone-700">Hasta</span>
                      <input type="date" value={adminTo} onChange={e => setAdminTo(e.target.value)} className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm" />
                    </label>
                  </div>
                  <label className="block">
                    <span className="text-sm text-stone-700">Nombre huésped / motivo</span>
                    <input type="text" value={adminGuest} onChange={e => setAdminGuest(e.target.value)} className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm" placeholder="Ej: Familia López / Mantenimiento" />
                  </label>
                  <label className="block">
                    <span className="text-sm text-stone-700">Estado</span>
                    <select value={adminStatus} onChange={(e) => setAdminStatus(e.target.value as Booking['status'])} className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white">
                      <option value="blocked">Bloqueada (no disponible)</option>
                      <option value="pending">Pendiente</option>
                      <option value="confirmed">Confirmada</option>
                    </select>
                  </label>
                  <button type="submit" className="w-full bg-stone-900 hover:bg-stone-800 text-white font-medium py-2.5 rounded-lg text-sm flex items-center justify-center gap-2">
                    <Lock className="w-4 h-4" /> Guardar
                  </button>
                </form>
              </div>

              <div className="lg:col-span-2">
                <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                  <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between gap-4">
                    <h3 className="font-semibold text-stone-800">Solicitudes y bloqueos</h3>
                    <span className="text-xs text-stone-500">{bookings.length} registros</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm min-w-[760px]">
                      <thead className="bg-stone-50 text-stone-600">
                        <tr>
                          <th className="text-left font-medium px-4 py-3">Unidad</th>
                          <th className="text-left font-medium px-4 py-3">Huésped</th>
                          <th className="text-left font-medium px-4 py-3">Estadía</th>
                          <th className="text-left font-medium px-4 py-3">Total</th>
                          <th className="text-left font-medium px-4 py-3">Estado</th>
                          <th className="text-right font-medium px-4 py-3">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {[...bookings].sort((a,b) => b.createdAt.localeCompare(a.createdAt)).map((b) => {
                          const unit = UNITS.find(u => u.id === b.unitId);
                          return (
                            <tr key={b.id} className="hover:bg-stone-50/60">
                              <td className="px-4 py-3">
                                <div className="font-medium text-stone-800">{unit?.name || b.unitId}</div>
                                <div className="text-xs text-stone-400">{b.source === 'web' ? 'Web' : 'Admin'}</div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="text-stone-800">{b.guestName}</div>
                                <div className="text-xs text-stone-500">{b.guestPhone !== '-' ? b.guestPhone : b.notes || '—'}</div>
                              </td>
                              <td className="px-4 py-3 text-stone-700">
                                <div>{formatDateShort(b.checkIn)} → {formatDateShort(b.checkOut)}</div>
                                <div className="text-xs text-stone-500">{nightsLabel(diffNights(b.checkIn, b.checkOut))}</div>
                              </td>
                              <td className="px-4 py-3 text-stone-700">{b.total > 0 ? formatARS(b.total) : '—'}</td>
                              <td className="px-4 py-3">
                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${statusColor(b.status)}`}>
                                  {statusLabel(b.status)}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center justify-end gap-2">
                                  {b.status !== 'confirmed' && b.status !== 'blocked' && (
                                    <button onClick={() => updateBookingStatus(b.id, 'confirmed')} className="text-xs px-2.5 py-1.5 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200">
                                      Confirmar
                                    </button>
                                  )}
                                  {b.status === 'confirmed' && (
                                    <button onClick={() => updateBookingStatus(b.id, 'pending')} className="text-xs px-2.5 py-1.5 rounded-md bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200">
                                      Pasar a pendiente
                                    </button>
                                  )}
                                  <button onClick={() => deleteBooking(b.id)} className="p-1.5 rounded-md text-stone-400 hover:text-red-600 hover:bg-red-50" title="Eliminar">
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                        {bookings.length === 0 && (
                          <tr>
                            <td colSpan={6} className="px-4 py-10 text-center text-stone-500">No hay reservas todavía.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-stone-950 text-stone-300 pt-14 pb-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-white/10">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-brand-700 text-white flex items-center justify-center">
                  <Mountain className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-serif text-xl font-bold text-white">{config.complexName}</div>
                  <div className="text-sm text-stone-400">{config.destination}</div>
                </div>
              </div>
              <p className="text-stone-400 max-w-md leading-relaxed">
                Un refugio natural para descansar y reconectar. Reservá directo y recibí atención personalizada, sin comisiones ni intermediarios.
              </p>
              <div className="mt-5 inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-brand-200">
                <BadgePercent className="w-4 h-4" /> Mejor precio garantizado reservando directo
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Contacto</h4>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-brand-400" /> +{config.whatsapp}</li>
                <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-brand-400" /> {config.destination}</li>
                <li className="flex items-center gap-2"><Clock className="w-4 h-4 text-brand-400" /> Check-in 14:00 / Check-out 10:00</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Secciones</h4>
              <ul className="space-y-2 text-sm">
                {navItems.map((n) => (
                  <li key={n.id}>
                    <button onClick={() => scrollTo(n.id)} className="hover:text-white transition-colors">{n.label}</button>
                  </li>
                ))}
                {adminMode && <li><button onClick={() => { setAdminView(true); scrollTo('gestion'); }} className="hover:text-white transition-colors">Gestión (demo)</button></li>}
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-sm">
            <p className="text-stone-500">© {new Date().getFullYear()} {config.complexName}. Todos los derechos reservados.</p>
            <p className="text-stone-400">
              Sistema web y motor de reservas desarrollado por{' '}
              <a href="https://kodasystems.com.ar" target="_blank" rel="noreferrer" className="text-brand-300 hover:text-brand-200 font-medium underline underline-offset-2">
                Koda Systems
              </a>
              <span className="text-stone-500"> (kodasystems.com.ar)</span>
            </p>
          </div>
        </div>
      </footer>

      {/* Floating config button */}
      {adminMode && (
        <button
          onClick={() => setShowConfig(true)}
          className="fixed bottom-5 right-5 z-50 bg-stone-900 hover:bg-stone-800 text-white px-4 py-3 rounded-full shadow-lg flex items-center gap-2 text-sm font-medium border border-white/10"
          title="Configurar demo"
        >
          <Settings className="w-4 h-4" />
          <span className="hidden sm:inline">Configurar Demo</span>
          <span className="sm:hidden">Demo</span>
        </button>
      )}

      {/* Config modal */}
      {adminMode && showConfig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowConfig(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 border border-stone-200">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="text-xs font-semibold text-brand-700 uppercase tracking-wide">Koda Systems</p>
                <h3 className="font-serif text-2xl font-bold text-stone-900 mt-1">Configurar demo</h3>
                <p className="text-sm text-stone-500 mt-1">Personalizá la demo para presentarla a tu cliente. Se guarda en este navegador.</p>
              </div>
              <button onClick={() => setShowConfig(false)} className="p-2 rounded-lg hover:bg-stone-100 text-stone-500">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-stone-700">Nombre del complejo</span>
                <input
                  type="text"
                  value={config.complexName}
                  onChange={(e) => setConfig({ ...config, complexName: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-stone-700">Destino / ubicación</span>
                <input
                  type="text"
                  value={config.destination}
                  onChange={(e) => setConfig({ ...config, destination: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                  placeholder="Ej: Sierra de la Ventana, Buenos Aires"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-stone-700">WhatsApp (con código de país, sin +)</span>
                <input
                  type="text"
                  value={config.whatsapp}
                  onChange={(e) => setConfig({ ...config, whatsapp: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                  placeholder="5492914123456"
                />
                <span className="text-xs text-stone-400 mt-1 block">Ejemplo Argentina: 549 + código de área + número.</span>
              </label>
              <label className="block">
                <span className="text-sm font-medium text-stone-700">Tarifa base por noche (ARS)</span>
                <input
                  type="number"
                  min={0}
                  value={config.baseRate}
                  onChange={(e) => setConfig({ ...config, baseRate: Number(e.target.value) || 0 })}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                />
                <span className="text-xs text-stone-400 mt-1 block">Las demás cabañas calculan su precio a partir de esta tarifa.</span>
              </label>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                onClick={() => { setConfig(DEFAULT_CONFIG); }}
                className="text-sm text-stone-500 hover:text-stone-800 underline underline-offset-2"
              >
                Restaurar valores
              </button>
              <button
                onClick={() => setShowConfig(false)}
                className="bg-brand-700 hover:bg-brand-800 text-white px-5 py-2.5 rounded-lg text-sm font-semibold"
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
