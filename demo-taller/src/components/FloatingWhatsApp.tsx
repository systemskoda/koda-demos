import { MessageCircle } from "lucide-react";
import type { ShopConfig } from "../lib/config";
import { buildWhatsAppUrl } from "../lib/config";

type Props = {
  config: ShopConfig;
};

export function FloatingWhatsApp({ config }: Props) {
  const link = buildWhatsAppUrl(
    config.whatsapp,
    `Hola ${config.shopName}, quería hacer una consulta.`
  );

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contactar por WhatsApp"
      className="fixed bottom-4 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-[#0b3d1f] shadow-lg shadow-emerald-950/40 transition-transform hover:scale-105 hover:bg-[#20bd5a]"
    >
      <MessageCircle className="h-7 w-7" />
      <span className="absolute -top-1 -right-1 flex h-4 w-4">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
        <span className="relative inline-flex h-4 w-4 rounded-full bg-emerald-300" />
      </span>
    </a>
  );
}
