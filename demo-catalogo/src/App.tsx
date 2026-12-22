import { useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import {
  Search,
  ShoppingCart,
  X,
  Plus,
  Minus,
  Trash2,
  MapPin,
  Phone,
  Settings,
  Store,
  Package,
  MessageCircle,
  SlidersHorizontal,
  Truck,
  Wrench,
  LayoutDashboard,
  Tag,
  Check,
  Sparkles,
} from './components/Icons'
import { useLocalStorage } from './hooks/useLocalStorage'
import { SEED_PRODUCTS } from './data'
import {
  CATEGORIES,
  DEFAULT_CONFIG,
  STOCK_LABELS,
  type CartItem,
  type DeliveryMethod,
  type PaymentMethod,
  type Product,
  type StockStatus,
  type StoreConfig,
} from './types'
import { formatARS, normalizePhone, uid } from './utils'

type Tab = 'catalogo' | 'admin'

const RUBROS = [
  'Ferretería Industrial',
  'Blanquería y Hogar',
  'Indumentaria',
  'Corralón y Materiales',
  'Repuestos y Autopartes',
]

function stockBadgeClass(stock: StockStatus) {
  switch (stock) {
    case 'en_stock':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200'
    case 'ultimas':
      return 'bg-amber-50 text-amber-700 ring-amber-200'
    case 'consultar':
      return 'bg-slate-100 text-slate-600 ring-slate-200'
  }
}

function stockDotClass(stock: StockStatus) {
  switch (stock) {
    case 'en_stock':
      return 'bg-emerald-500'
    case 'ultimas':
      return 'bg-amber-500'
    case 'consultar':
      return 'bg-slate-400'
  }
}

function readConfigFromURL(): Partial<StoreConfig> {
  if (typeof window === 'undefined') return {}
  const p = new URLSearchParams(window.location.search)
  const patch: Partial<StoreConfig> = {}
  const nombre = p.get('nombre')?.trim()
  const ubicacion = p.get('ubicacion')?.trim()
  const wa = p.get('wa')?.replace(/\D/g, '')
  const rubro = p.get('rubro')?.trim().toLowerCase()
  if (nombre) patch.storeName = nombre
  if (ubicacion) patch.location = ubicacion
  if (wa) patch.whatsapp = wa
  const matchedRubro = rubro ? RUBROS.find((r) => r.toLowerCase() === rubro) : undefined
  if (matchedRubro) patch.rubro = matchedRubro
  return patch
}

function hasAdminParam(): boolean {
  if (typeof window === 'undefined') return false
  return new URLSearchParams(window.location.search).get('admin') === '1'
}

export default function App() {
  const [config, setConfig] = useLocalStorage<StoreConfig>('koda_config', DEFAULT_CONFIG)
  const [products, setProducts] = useLocalStorage<Product[]>('koda_products', SEED_PRODUCTS)
  const [cart, setCart] = useLocalStorage<CartItem[]>('koda_cart', [])

  const [tab, setTab] = useState<Tab>('catalogo')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string>('Todas')
  const [onlyStock, setOnlyStock] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [configOpen, setConfigOpen] = useState(false)
  const [adminMode, setAdminMode] = useState<boolean>(() => hasAdminParam())
  const [notice, setNotice] = useState<string | null>(null)

  const [delivery, setDelivery] = useState<DeliveryMethod>('retiro')
  const [address, setAddress] = useState('')
  const [payment, setPayment] = useState<PaymentMethod>('efectivo')
  const [customerName, setCustomerName] = useState('')
  const [customerNote, setCustomerNote] = useState('')

  const [massPercent, setMassPercent] = useState<number>(10)
  const [adminSearch, setAdminSearch] = useState('')
  const [newProduct, setNewProduct] = useState({
    name: '',
    sku: '',
    category: CATEGORIES[0] as string,
    price: '',
    stock: 'en_stock' as StockStatus,
    offer: false,
    image: '',
    description: '',
  })

  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(null), 2600)
    return () => clearTimeout(t)
  }, [notice])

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
    document.title = `${config.storeName} | Sitio Web`
    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', `${config.storeName} · ${config.rubro}. Catálogo digital y pedidos por WhatsApp.`)
  }, [config.storeName, config.rubro])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setAdminMode((v) => {
          const next = !v
          if (!next) { setTab('catalogo'); setConfigOpen(false) }
          return next
        })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const cartCount = useMemo(() => cart.reduce((a, i) => a + i.quantity, 0), [cart])

  const cartLines = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId)
        if (!product) return null
        return { ...item, product, lineTotal: product.price * item.quantity }
      })
      .filter(Boolean) as { productId: string; quantity: number; product: Product; lineTotal: number }[]
  }, [cart, products])

  const subtotal = useMemo(() => cartLines.reduce((a, l) => a + l.lineTotal, 0), [cartLines])

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase()
    return products.filter((p) => {
      const matchQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
      const matchCat = category === 'Todas' || p.category === category
      const matchStock = !onlyStock || p.stock !== 'consultar'
      return matchQ && matchCat && matchStock
    })
  }, [products, search, category, onlyStock])

  const adminFiltered = useMemo(() => {
    const q = adminSearch.trim().toLowerCase()
    if (!q) return products
    return products.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
  }, [products, adminSearch])

  function addToCart(productId: string) {
    const product = products.find((p) => p.id === productId)
    if (!product || product.stock === 'consultar') return
    setCart((prev) => {
      const found = prev.find((i) => i.productId === productId)
      if (found) return prev.map((i) => (i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i))
      return [...prev, { productId, quantity: 1 }]
    })
    setNotice('Producto agregado al pedido')
  }

  function updateQty(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((i) => (i.productId === productId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0),
    )
  }

  function removeFromCart(productId: string) {
    setCart((prev) => prev.filter((i) => i.productId !== productId))
  }

  function clearCart() {
    setCart([])
  }

  function buildWhatsAppMessage() {
    const lines: string[] = []
    lines.push(`Hola ${config.storeName}! Quiero hacer un pedido:`)
    lines.push('')
    cartLines.forEach((l, idx) => {
      const pricePart = config.showPrices ? ` - ${formatARS(l.lineTotal)}` : ''
      lines.push(`${idx + 1}. [${l.product.sku}] ${l.product.name} x${l.quantity}${pricePart}`)
    })
    lines.push('')
    if (config.showPrices) {
      lines.push(`*Subtotal:* ${formatARS(subtotal)}`)
    }
    lines.push(`*Entrega:* ${delivery === 'retiro' ? 'Retiro en local' : 'Envío a domicilio'}`)
    if (delivery === 'envio' && address.trim()) {
      lines.push(`*Dirección:* ${address.trim()}`)
    }
    lines.push(`*Pago:* ${payment === 'efectivo' ? 'Efectivo' : payment === 'transferencia' ? 'Transferencia' : 'Tarjeta'}`)
    if (customerName.trim()) lines.push(`*Nombre:* ${customerName.trim()}`)
    if (customerNote.trim()) lines.push(`*Nota:* ${customerNote.trim()}`)
    lines.push('')
    lines.push('Enviado desde el catálogo digital.')
    return lines.join('\n')
  }

  function sendWhatsApp() {
    if (cartLines.length === 0) return
    if (delivery === 'envio' && !address.trim()) {
      setNotice('Ingresá una dirección para el envío')
      return
    }
    const phone = normalizePhone(config.whatsapp)
    const text = encodeURIComponent(buildWhatsAppMessage())
    const url = `https://wa.me/${phone}?text=${text}`
    window.open(url, '_blank')
  }

  function updateProduct(id: string, patch: Partial<Product>) {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  }

  function cycleStock(id: string) {
    const order: StockStatus[] = ['en_stock', 'ultimas', 'consultar']
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p
        const idx = order.indexOf(p.stock)
        return { ...p, stock: order[(idx + 1) % order.length] }
      }),
    )
  }

  function applyMassAdjust() {
    const factor = 1 + massPercent / 100
    setProducts((prev) => prev.map((p) => ({ ...p, price: Math.max(0, Math.round(p.price * factor)) })))
    setNotice(`Precios actualizados ${massPercent >= 0 ? '+' : ''}${massPercent}%`)
  }

  function addNewProduct() {
    if (!newProduct.name.trim() || !newProduct.sku.trim() || !newProduct.price) {
      setNotice('Completá nombre, SKU y precio')
      return
    }
    const product: Product = {
      id: uid(),
      name: newProduct.name.trim(),
      sku: newProduct.sku.trim().toUpperCase(),
      category: newProduct.category,
      price: Math.max(0, Math.round(Number(newProduct.price))),
      stock: newProduct.stock,
      offer: newProduct.offer,
      image:
        newProduct.image.trim() ||
        'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?w=600&q=80&auto=format&fit=crop',
      description: newProduct.description.trim() || 'Producto agregado desde el panel.',
    }
    setProducts((prev) => [product, ...prev])
    setNewProduct({
      name: '',
      sku: '',
      category: CATEGORIES[0],
      price: '',
      stock: 'en_stock',
      offer: false,
      image: '',
      description: '',
    })
    setNotice('Producto agregado al catálogo')
  }

  function resetDemo() {
    setProducts(SEED_PRODUCTS)
    setCart([])
    setConfig(DEFAULT_CONFIG)
    setNotice('Demo restablecida')
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="bg-slate-950 text-slate-200 text-xs">
        <div className="mx-auto max-w-7xl px-4 py-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="h-3.5 w-3.5 text-orange-400 flex-shrink-0" />
            <span className="truncate">Demo comercial de catálogo digital para comercios minoristas</span>
          </div>
          <a href="https://kodasystems.com.ar" target="_blank" rel="noreferrer" className="hidden sm:inline-flex items-center gap-1 text-orange-300 hover:text-orange-200 font-medium">
            Koda Systems <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      <header className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:py-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center shadow-sm flex-shrink-0">
                <Wrench className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 truncate">{config.storeName}</h1>
                  <span className="inline-flex items-center rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-orange-700 ring-1 ring-orange-200">{config.rubro}</span>
                </div>
                <div className="mt-1 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-slate-400" />{config.location}</span>
                  <span className="inline-flex items-center gap-1.5"><Phone className="h-4 w-4 text-slate-400" />+{normalizePhone(config.whatsapp)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                <button onClick={() => setTab('catalogo')} className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-sm font-semibold transition ${tab === 'catalogo' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
                  <Store className="h-4 w-4" />
                  <span>Catálogo</span>
                </button>
                <button onClick={() => setTab('admin')} className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-sm font-semibold transition ${tab === 'admin' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
                  <LayoutDashboard className="h-4 w-4" />
                  <span className="hidden sm:inline">Panel Dueño</span>
                  <span className="sm:hidden">Dueño</span>
                </button>
              </div>
              <button onClick={() => setCartOpen(true)} className="relative inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-orange-700 transition">
                <ShoppingCart className="h-4 w-4" />
                <span className="hidden sm:inline">Mi pedido</span>
                {cartCount > 0 && <span className="absolute -top-2 -right-2 min-w-5 h-5 px-1 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">{cartCount}</span>}
              </button>
            </div>
          </div>
        </div>
      </header>

      {tab === 'catalogo' && (
        <div className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
          <div className="mx-auto max-w-7xl px-4 py-3">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nombre o código SKU..." className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />
                {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"><X className="h-4 w-4" /></button>}
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
                  <input type="checkbox" checked={onlyStock} onChange={(e) => setOnlyStock(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500" />
                  <span className="font-medium">Solo en stock</span>
                </label>
                <div className="hidden sm:block h-5 w-px bg-slate-200" />
                <span className="text-xs text-slate-500">{filteredProducts.length} productos</span>
              </div>
            </div>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
              {['Todas', ...CATEGORIES].map((cat) => (
                <button key={cat} onClick={() => setCategory(cat)} className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold border transition ${category === cat ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}>
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
        {tab === 'catalogo' ? (
          <>
            <div className="mb-6">
              <p className="text-sm font-semibold text-orange-600 uppercase tracking-wider">Catálogo digital</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">Pedí fácil, rápido y por WhatsApp</h2>
              <p className="mt-2 text-sm text-slate-600 max-w-2xl">Elegí los productos, armá tu pedido y envialo directo al comercio. Sin vueltas.</p>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
                <Package className="h-10 w-10 text-slate-300 mx-auto" />
                <h3 className="mt-4 font-semibold text-slate-900">No encontramos productos</h3>
                <p className="mt-1 text-sm text-slate-500">Probá con otra búsqueda o limpiá los filtros.</p>
                <button onClick={() => { setSearch(''); setCategory('Todas'); setOnlyStock(false) }} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">Limpiar filtros</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {filteredProducts.map((p) => {
                  const inCart = cart.find((c) => c.productId === p.id)
                  return (
                    <article key={p.id} className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg hover:shadow-slate-200/50 transition-all duration-200 flex flex-col">
                      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                        <img src={p.image} alt={p.name} loading="lazy" className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300" onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?w=600&q=80&auto=format&fit=crop' }} />
                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                          {p.offer && <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow"><Tag className="h-3 w-3" /> Oferta</span>}
                        </div>
                        <div className="absolute top-3 right-3">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ${stockBadgeClass(p.stock)} bg-white/95 backdrop-blur`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${stockDotClass(p.stock)}`} />
                            {STOCK_LABELS[p.stock]}
                          </span>
                        </div>
                      </div>
                      <div className="p-4 flex flex-col flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">{p.sku}</p>
                          <p className="text-[11px] text-slate-500">{p.category}</p>
                        </div>
                        <h3 className="mt-1 font-semibold text-slate-900 leading-snug line-clamp-2 min-h-[2.5rem]">{p.name}</h3>
                        <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 min-h-[2rem]">{p.description}</p>
                        <div className="mt-4">
                          {config.showPrices ? (
                            <div className="flex items-baseline gap-2">
                              <span className="text-xl font-extrabold text-slate-900">{formatARS(p.price)}</span>
                              {p.offer && <span className="text-xs text-slate-400 line-through">{formatARS(Math.round(p.price * 1.15))}</span>}
                            </div>
                          ) : (
                            <span className="text-sm font-semibold text-slate-700">Consultar precio</span>
                          )}
                          <p className="text-[11px] text-slate-400 mt-0.5">IVA incluido</p>
                        </div>
                        <div className="mt-4">
                          {p.stock === 'consultar' ? (
                            <a href={`https://wa.me/${normalizePhone(config.whatsapp)}?text=${encodeURIComponent(`Hola! Quisiera consultar por el producto [${p.sku}] ${p.name}`)}`} target="_blank" rel="noreferrer" className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition">
                              <MessageCircle className="h-4 w-4 text-emerald-600" />
                              Consultar
                            </a>
                          ) : inCart ? (
                            <div className="flex items-center gap-2">
                              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                                <button onClick={() => updateQty(p.id, -1)} className="p-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-l-xl"><Minus className="h-4 w-4" /></button>
                                <span className="w-8 text-center text-sm font-semibold">{inCart.quantity}</span>
                                <button onClick={() => updateQty(p.id, 1)} className="p-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-r-xl"><Plus className="h-4 w-4" /></button>
                              </div>
                              <button onClick={() => setCartOpen(true)} className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition">
                                <Check className="h-4 w-4" />
                                En pedido
                              </button>
                            </div>
                          ) : (
                            <button onClick={() => addToCart(p.id)} className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition">
                              <Plus className="h-4 w-4" />
                              Agregar al pedido
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
              <FeatureCard icon={MessageCircle} color="orange" title="Pedido por WhatsApp" text="El cliente arma el carrito y te llega el pedido listo, sin llamadas." />
              <FeatureCard icon={SlidersHorizontal} color="emerald" title="Fácil de actualizar" text="Cambiá precios y stock en segundos desde el celular, sin depender de nadie." />
              <FeatureCard icon={Truck} color="sky" title="Retiro o envío" text="Tus clientes eligen cómo recibir y cómo pagar. Todo en un solo mensaje." />
            </div>
          </>
        ) : (
          <AdminPanel
            products={adminFiltered}
            allProducts={products}
            massPercent={massPercent}
            setMassPercent={setMassPercent}
            applyMassAdjust={applyMassAdjust}
            updateProduct={updateProduct}
            cycleStock={cycleStock}
            newProduct={newProduct}
            setNewProduct={setNewProduct}
            addNewProduct={addNewProduct}
            adminSearch={adminSearch}
            setAdminSearch={setAdminSearch}
            showPrices={config.showPrices}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm">K</div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Desarrollado por Koda Systems</p>
                <a href="https://kodasystems.com.ar" target="_blank" rel="noreferrer" className="text-sm text-orange-600 hover:text-orange-700 font-medium">kodasystems.com.ar</a>
              </div>
            </div>
            <p className="text-sm text-slate-500 max-w-md">Esta es una demo comercial. Los datos se guardan solo en este navegador para mostrar el funcionamiento.</p>
          </div>
        </div>
      </footer>

      {/* Cart Drawer */}
      <div className={`fixed inset-0 z-50 ${cartOpen ? '' : 'pointer-events-none'}`} aria-hidden={!cartOpen}>
        <div className={`absolute inset-0 bg-slate-900/40 transition-opacity duration-300 ${cartOpen ? 'opacity-100' : 'opacity-0'}`} onClick={() => setCartOpen(false)} />
        <aside className={`absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl border-l border-slate-200 flex flex-col transition-transform duration-300 ${cartOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Tu pedido</h2>
              <p className="text-xs text-slate-500">{cartCount} {cartCount === 1 ? 'producto' : 'productos'}</p>
            </div>
            <button onClick={() => setCartOpen(false)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"><X className="h-5 w-5" /></button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4 scrollbar-thin">
            {cartLines.length === 0 ? (
              <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center px-6">
                <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-4"><ShoppingCart className="h-7 w-7" /></div>
                <p className="font-semibold text-slate-900">Tu pedido está vacío</p>
                <p className="text-sm text-slate-500 mt-1">Agregá productos del catálogo para armar el pedido.</p>
                <button onClick={() => { setCartOpen(false); setTab('catalogo') }} className="mt-4 text-sm font-semibold text-orange-600 hover:text-orange-700">Ver catálogo</button>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {cartLines.map((line) => (
                    <div key={line.productId} className="flex gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/50">
                      <img src={line.product.image} alt={line.product.name} className="h-16 w-16 rounded-lg object-cover bg-slate-100 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{line.product.sku}</p>
                            <p className="text-sm font-medium text-slate-900 leading-snug line-clamp-2">{line.product.name}</p>
                          </div>
                          <button onClick={() => removeFromCart(line.productId)} className="p-1 text-slate-400 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                            <button onClick={() => updateQty(line.productId, -1)} className="p-1.5 text-slate-600 hover:bg-slate-50 rounded-l-lg"><Minus className="h-3.5 w-3.5" /></button>
                            <span className="w-7 text-center text-xs font-semibold">{line.quantity}</span>
                            <button onClick={() => updateQty(line.productId, 1)} className="p-1.5 text-slate-600 hover:bg-slate-50 rounded-r-lg"><Plus className="h-3.5 w-3.5" /></button>
                          </div>
                          {config.showPrices && <span className="text-sm font-semibold text-slate-900">{formatARS(line.lineTotal)}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-200 space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Entrega</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => setDelivery('retiro')} className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${delivery === 'retiro' ? 'border-orange-300 bg-orange-50 text-orange-800 ring-2 ring-orange-100' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>Retiro en local</button>
                      <button onClick={() => setDelivery('envio')} className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${delivery === 'envio' ? 'border-orange-300 bg-orange-50 text-orange-800 ring-2 ring-orange-100' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>Envío a domicilio</button>
                    </div>
                    {delivery === 'envio' && <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Dirección de entrega" className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Forma de pago</p>
                    <div className="grid grid-cols-3 gap-2">
                      {([{ v: 'efectivo', label: 'Efectivo' }, { v: 'transferencia', label: 'Transferencia' }, { v: 'tarjeta', label: 'Tarjeta' }] as const).map((opt) => (
                        <button key={opt.v} onClick={() => setPayment(opt.v)} className={`rounded-xl border px-2 py-2.5 text-xs sm:text-sm font-medium transition ${payment === opt.v ? 'border-orange-300 bg-orange-50 text-orange-800 ring-2 ring-orange-100' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>{opt.label}</button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Tu nombre (opcional)" className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />
                    <textarea value={customerNote} onChange={(e) => setCustomerNote(e.target.value)} placeholder="Nota para el comercio (opcional)" rows={2} className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100 resize-none" />
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="border-t border-slate-200 p-5 bg-white space-y-3">
            {config.showPrices && cartLines.length > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Subtotal estimado</span>
                <span className="text-lg font-extrabold text-slate-900">{formatARS(subtotal)}</span>
              </div>
            )}
            <button onClick={sendWhatsApp} disabled={cartLines.length === 0} className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm">
              <MessageCircle className="h-5 w-5" />
              Enviar pedido por WhatsApp
            </button>
            {cartLines.length > 0 && <button onClick={clearCart} className="w-full text-xs text-slate-500 hover:text-slate-700 py-1">Vaciar pedido</button>}
            <p className="text-[11px] text-slate-400 text-center">Se abrirá WhatsApp con el mensaje listo para enviar.</p>
          </div>
        </aside>
      </div>

      {/* Config Modal */}
      {configOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setConfigOpen(false)} />
          <div className="relative w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white px-5 py-4 border-b border-slate-200 flex items-center justify-between rounded-t-2xl">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Personalizar demo</h2>
                <p className="text-xs text-slate-500">Mostrá esta demo con los datos del cliente.</p>
              </div>
              <button onClick={() => setConfigOpen(false)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-5 space-y-4">
              <Field label="Nombre del comercio">
                <input value={config.storeName} onChange={(e) => setConfig({ ...config, storeName: e.target.value })} className="input" />
              </Field>
              <Field label="Rubro">
                <select value={config.rubro} onChange={(e) => setConfig({ ...config, rubro: e.target.value })} className="input">
                  {RUBROS.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </Field>
              <Field label="Ubicación">
                <input value={config.location} onChange={(e) => setConfig({ ...config, location: e.target.value })} className="input" placeholder="Dirección / Ciudad" />
              </Field>
              <Field label="WhatsApp (con código de país, sin +)">
                <input value={config.whatsapp} onChange={(e) => setConfig({ ...config, whatsapp: e.target.value })} className="input" placeholder="5493515551234" />
                <p className="mt-1 text-[11px] text-slate-500">Ejemplo Argentina: 549 + código de área + número.</p>
              </Field>
              <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 bg-slate-50">
                <div>
                  <p className="text-sm font-medium text-slate-900">Mostrar precios</p>
                  <p className="text-xs text-slate-500">Si se desactiva, se muestra "Consultar precio".</p>
                </div>
                <button onClick={() => setConfig({ ...config, showPrices: !config.showPrices })} className={`relative inline-flex h-7 w-12 items-center rounded-full transition ${config.showPrices ? 'bg-orange-600' : 'bg-slate-300'}`}>
                  <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${config.showPrices ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => { resetDemo(); setConfigOpen(false) }} className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Restablecer demo</button>
                <button onClick={() => { setConfigOpen(false); setNotice('Configuración guardada') }} className="flex-1 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">Listo</button>
              </div>
              <p className="text-[11px] text-slate-400 text-center">Los cambios se guardan en este navegador (localStorage).</p>
            </div>
          </div>
        </div>
      )}

      {adminMode && (
        <button onClick={() => setConfigOpen(true)} className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur border border-slate-200 shadow-lg shadow-slate-900/5 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-white hover:border-slate-300 transition">
          <Settings className="h-4 w-4 text-orange-600" />
          <span className="hidden sm:inline">Personalizar Demo</span>
          <span className="sm:hidden">Personalizar</span>
          <span className="hidden md:inline text-slate-400 font-normal">· Koda Systems</span>
        </button>
      )}

      <div className={`fixed bottom-4 right-4 z-50 transition-all duration-300 ${notice ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'}`}>
        <div className="rounded-xl bg-slate-900 text-white px-4 py-3 text-sm font-medium shadow-lg flex items-center gap-2">
          <Check className="h-4 w-4 text-emerald-400" />
          {notice}
        </div>
      </div>
    </div>
  )
}

function FeatureCard({ icon: Icon, color, title, text }: { icon: typeof MessageCircle; color: 'orange' | 'emerald' | 'sky'; title: string; text: string }) {
  const colors = {
    orange: 'bg-orange-50 text-orange-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    sky: 'bg-sky-50 text-sky-600',
  }
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 flex gap-4">
      <div className={`h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 ${colors[color]}`}><Icon className="h-5 w-5" /></div>
      <div>
        <h3 className="font-semibold text-slate-900">{title}</h3>
        <p className="text-sm text-slate-600 mt-1">{text}</p>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-slate-700 mb-1.5">{label}</span>
      {children}
    </label>
  )
}

function AdminPanel(props: {
  products: Product[]
  allProducts: Product[]
  massPercent: number
  setMassPercent: (n: number) => void
  applyMassAdjust: () => void
  updateProduct: (id: string, patch: Partial<Product>) => void
  cycleStock: (id: string) => void
  newProduct: { name: string; sku: string; category: string; price: string; stock: StockStatus; offer: boolean; image: string; description: string }
  setNewProduct: Dispatch<SetStateAction<{ name: string; sku: string; category: string; price: string; stock: StockStatus; offer: boolean; image: string; description: string }>>
  addNewProduct: () => void
  adminSearch: string
  setAdminSearch: (s: string) => void
  showPrices: boolean
}) {
  const { products, allProducts, massPercent, setMassPercent, applyMassAdjust, updateProduct, cycleStock, newProduct, setNewProduct, addNewProduct, adminSearch, setAdminSearch } = props

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-orange-600 uppercase tracking-wider">Demo admin</p>
        <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">Panel del dueño</h2>
        <p className="mt-2 text-sm text-slate-600 max-w-2xl">Así de simple es actualizar el catálogo: precios, stock y productos nuevos desde cualquier dispositivo.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Productos</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{allProducts.length}</p>
          <p className="text-xs text-slate-500 mt-1">en el catálogo</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">En stock</p>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">{allProducts.filter((p) => p.stock === 'en_stock').length}</p>
          <p className="text-xs text-slate-500 mt-1">listos para vender</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Consultar / Últimas</p>
          <p className="mt-2 text-2xl font-extrabold text-amber-600">{allProducts.filter((p) => p.stock !== 'en_stock').length}</p>
          <p className="text-xs text-slate-500 mt-1">requieren atención</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h3 className="font-semibold text-slate-900 flex items-center gap-2"><SlidersHorizontal className="h-4 w-4 text-orange-600" />Ajuste masivo de precios</h3>
            <p className="text-sm text-slate-500 mt-1">Aumentá o bajá todos los precios por porcentaje (ideal para listas de proveedor).</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <input type="number" value={massPercent} onChange={(e) => setMassPercent(Number(e.target.value))} className="w-24 rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />
              <span className="text-sm text-slate-600">%</span>
            </div>
            <button onClick={applyMassAdjust} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">
              Aplicar ajuste
            </button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {[5, 10, 15, -5].map((v) => (
            <button key={v} onClick={() => setMassPercent(v)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${massPercent === v ? 'bg-orange-50 border-orange-200 text-orange-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
              {v > 0 ? `+${v}%` : `${v}%`}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="font-semibold text-slate-900">Productos del catálogo</h3>
            <p className="text-sm text-slate-500">Editá precio, stock u oferta. Tocá el estado para cambiarlo.</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input value={adminSearch} onChange={(e) => setAdminSearch(e.target.value)} placeholder="Buscar en panel..." className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="text-left font-semibold px-4 py-3">Producto</th>
                <th className="text-left font-semibold px-4 py-3">Categoría</th>
                <th className="text-left font-semibold px-4 py-3">Precio (ARS)</th>
                <th className="text-left font-semibold px-4 py-3">Stock</th>
                <th className="text-left font-semibold px-4 py-3">Oferta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3 min-w-[260px]">
                      <img src={p.image} alt={p.name} className="h-10 w-10 rounded-lg object-cover bg-slate-100 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900 truncate">{p.name}</p>
                        <p className="text-xs text-slate-400">{p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{p.category}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400">$</span>
                      <input
                        type="number"
                        value={p.price}
                        onChange={(e) => updateProduct(p.id, { price: Math.max(0, Math.round(Number(e.target.value || 0))) })}
                        className="w-28 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => cycleStock(p.id)} className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${stockBadgeClass(p.stock)} hover:opacity-90 transition`} title="Click para cambiar estado">
                      <span className={`h-1.5 w-1.5 rounded-full ${stockDotClass(p.stock)}`} />
                      {STOCK_LABELS[p.stock]}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => updateProduct(p.id, { offer: !p.offer })} className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold border transition ${p.offer ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
                      <Tag className="h-3.5 w-3.5" />
                      {p.offer ? 'Activa' : 'Sin oferta'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {products.length === 0 && <div className="p-8 text-center text-sm text-slate-500">No hay productos que coincidan.</div>}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-semibold text-slate-900 flex items-center gap-2"><Plus className="h-4 w-4 text-orange-600" />Agregar producto nuevo</h3>
            <p className="text-sm text-slate-500 mt-1">Cargá un producto al catálogo en segundos (se guarda en este navegador).</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Field label="Nombre *">
            <input value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} className="input" placeholder="Ej: Disco de corte 115mm" />
          </Field>
          <Field label="SKU / Código *">
            <input value={newProduct.sku} onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })} className="input" placeholder="Ej: HM-099" />
          </Field>
          <Field label="Categoría">
            <select value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} className="input">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Precio (ARS) *">
            <input type="number" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} className="input" placeholder="0" />
          </Field>
          <Field label="Stock inicial">
            <select value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value as StockStatus })} className="input">
              <option value="en_stock">En stock</option>
              <option value="ultimas">Últimas unidades</option>
              <option value="consultar">Consultar</option>
            </select>
          </Field>
          <Field label="URL de imagen (opcional)">
            <input value={newProduct.image} onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })} className="input" placeholder="https://..." />
          </Field>
          <div className="sm:col-span-2 lg:col-span-2">
            <Field label="Descripción">
              <input value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} className="input" placeholder="Descripción corta del producto" />
            </Field>
          </div>
          <div className="flex items-end">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none h-[42px]">
              <input type="checkbox" checked={newProduct.offer} onChange={(e) => setNewProduct({ ...newProduct, offer: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500" />
              <span className="font-medium">Marcar como oferta</span>
            </label>
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button onClick={addNewProduct} className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 shadow-sm">
            <Plus className="h-4 w-4" />
            Agregar al catálogo
          </button>
        </div>
      </div>
    </div>
  )
}
