export type StockStatus = 'en_stock' | 'ultimas' | 'consultar'

export interface Product {
  id: string
  sku: string
  name: string
  category: string
  price: number
  stock: StockStatus
  offer: boolean
  image: string
  description: string
}

export interface CartItem {
  productId: string
  quantity: number
}

export type DeliveryMethod = 'retiro' | 'envio'
export type PaymentMethod = 'efectivo' | 'transferencia' | 'tarjeta'

export interface StoreConfig {
  storeName: string
  rubro: string
  location: string
  whatsapp: string
  showPrices: boolean
}

export const CATEGORIES = [
  'Herramientas Eléctricas',
  'Herramientas Manuales',
  'Sanitarios',
  'Electricidad',
  'Pinturería',
] as const

export const STOCK_LABELS: Record<StockStatus, string> = {
  en_stock: 'En stock',
  ultimas: 'Últimas unidades',
  consultar: 'Consultar',
}

export const DEFAULT_CONFIG: StoreConfig = {
  storeName: 'Ferretería El Progreso',
  rubro: 'Ferretería Industrial',
  location: 'Av. San Martín 1245, Córdoba',
  whatsapp: '5493515551234',
  showPrices: true,
}
