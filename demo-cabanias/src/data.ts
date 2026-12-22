import type { Unit } from './types';

export const UNITS: Unit[] = [
  {
    id: 'bosque',
    name: 'Cabaña Bosque',
    description:
      'Refugio cálido rodeado de pinos, ideal para familias que buscan descanso y naturaleza. Galería con parrilla y vista al jardín.',
    capacityLabel: '2 a 4 personas',
    maxGuests: 4,
    beds: '1 matrimonial + 2 camas',
    size: '65 m²',
    priceMultiplier: 1,
    amenities: ['Wi-Fi fibra', 'Parrilla privada', 'Cocina equipada', 'Calefacción', 'Cochera cubierta', 'Ropa blanca'],
    images: [
      'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1523217582562-09d0def993a6?q=80&w=1200&auto=format&fit=crop',
    ],
    highlight: 'Ideal familias',
  },
  {
    id: 'mirador',
    name: 'Cabaña Mirador',
    description:
      'Nuestra unidad más amplia, con ventanales panorámicos y deck privado. Perfecta para grupos que quieren disfrutar con comodidad.',
    capacityLabel: '4 a 6 personas',
    maxGuests: 6,
    beds: '1 matrimonial + 2 cuchetas',
    size: '95 m²',
    priceMultiplier: 1.45,
    amenities: ['Wi-Fi fibra', 'Parrilla privada', 'Pileta climatizada', 'Deck con vista', 'Cochera cubierta', 'Smart TV'],
    images: [
      'https://images.unsplash.com/photo-1510798831971-661eb04b3739?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop',
    ],
    highlight: 'Más elegida',
  },
  {
    id: 'suite',
    name: 'Suite Parejas',
    description:
      'Escapada romántica con jacuzzi, iluminación cálida y detalles pensados para desconectar. Desayuno seco de bienvenida incluido.',
    capacityLabel: '2 personas',
    maxGuests: 2,
    beds: '1 king size',
    size: '45 m²',
    priceMultiplier: 0.9,
    amenities: ['Wi-Fi fibra', 'Jacuzzi', 'Desayuno seco', 'Calefacción', 'Cochera cubierta', 'Balcón privado'],
    images: [
      'https://images.unsplash.com/photo-1601918774946-25832a4be0d6?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?q=80&w=1200&auto=format&fit=crop',
    ],
    highlight: 'Escapada romántica',
  },
];

export const FAQS = [
  {
    q: '¿Cuáles son los horarios de check-in y check-out?',
    a: 'El check-in es a partir de las 14:00 hs y el check-out hasta las 10:00 hs. Consultanos si necesitás flexibilidad, sujeto a disponibilidad.',
  },
  {
    q: '¿Se aceptan mascotas?',
    a: 'Sí, aceptamos mascotas pequeñas con previo aviso. Te pedimos que nos avises al momento de reservar para preparar la unidad adecuadamente.',
  },
  {
    q: '¿Cuáles son las formas de pago?',
    a: 'Aceptamos transferencia bancaria, efectivo y Mercado Pago. Para confirmar la reserva solicitamos una seña del 30% del total.',
  },
  {
    q: '¿La tarifa incluye desayuno?',
    a: 'La Suite Parejas incluye desayuno seco de bienvenida. En las demás unidades podemos sumar desayuno regional opcional con costo adicional.',
  },
  {
    q: '¿Qué pasa si necesito cancelar?',
    a: 'Podés cancelar sin cargo hasta 7 días antes del ingreso. Dentro de ese plazo, la seña puede usarse como crédito para otra fecha dentro de los próximos 6 meses.',
  },
];

export const ATTRACTIONS = [
  { name: 'Cerro Ventana', distance: '12 km', desc: 'Trekking y miradores naturales.' },
  { name: 'Centro del pueblo', distance: '3 km', desc: 'Gastronomía, artesanías y paseo.' },
  { name: 'Río Sauce Grande', distance: '8 km', desc: 'Pesca y picnic al aire libre.' },
  { name: 'Reserva Natural', distance: '15 km', desc: 'Avistaje de flora y fauna.' },
];
