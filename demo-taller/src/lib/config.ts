export type ShopConfig = {
  shopName: string;
  city: string;
  address: string;
  whatsapp: string;
  is24hs: boolean;
};

export const DEFAULT_CONFIG: ShopConfig = {
  shopName: "Taller Mecánico Integral",
  city: "Bahía Blanca",
  address: "Alberdi 2265, Bahía Blanca",
  whatsapp: "5492914000000",
  is24hs: false,
};

export const STORAGE_KEY = "koda-taller-demo-config-v1";

export function readConfigFromURL(): Partial<ShopConfig> {
  if (typeof window === "undefined") return {};
  const p = new URLSearchParams(window.location.search);
  const patch: Partial<ShopConfig> = {};
  const nombre = p.get("nombre")?.trim();
  const ubicacion = p.get("ubicacion")?.trim();
  const wa = p.get("wa")?.replace(/\D/g, "");
  if (nombre) patch.shopName = nombre;
  if (ubicacion) {
    patch.address = ubicacion;
    const parts = ubicacion.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length > 1) patch.city = parts[parts.length - 1];
  }
  if (wa) patch.whatsapp = wa;
  return patch;
}

export function hasAdminParam(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("admin") === "1";
}

export function loadConfig(): ShopConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  let base: ShopConfig = DEFAULT_CONFIG;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ShopConfig>;
      base = { ...DEFAULT_CONFIG, ...parsed };
    }
  } catch {
    base = DEFAULT_CONFIG;
  }
  const fromUrl = readConfigFromURL();
  return Object.keys(fromUrl).length ? { ...base, ...fromUrl } : base;
}

export function saveConfig(config: ShopConfig) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

export function buildWhatsAppUrl(phone: string, message: string) {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatPhoneDisplay(phone: string) {
  const d = phone.replace(/\D/g, "");
  // Expecting 5492914000000 -> +54 9 291 400-0000
  if (d.length === 13 && d.startsWith("549")) {
    const area = d.slice(3, 6);
    const rest = d.slice(6);
    return `+54 9 ${area} ${rest.slice(0, 3)}-${rest.slice(3)}`;
  }
  if (d.length >= 10) {
    return `+${d}`;
  }
  return phone;
}
