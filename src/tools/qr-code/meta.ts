import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "qr-code-generator",
  id: "qr-code",
  category: "generators",
  icon: "QR",
  name: {
    es: "Generador de Código QR",
    en: "QR Code Generator",
  },
  shortName: {
    es: "QR Code",
    en: "QR Code",
  },
  description: {
    es: "Genera códigos QR desde texto o URLs, 100% en tu navegador, sin servidores.",
    en: "Generate QR codes from text or URLs, 100% in your browser, no servers.",
  },
  keywords: {
    es: ["qr", "código qr", "generador", "qrcode"],
    en: ["qr", "qr code", "generator", "qrcode"],
  },
  longDescription: {
    es: "Genera códigos QR desde enlaces, texto, emails o datos de contacto para compartir contenido de forma rápida desde móviles. Este generador de QR funciona en el navegador, permite previsualizar el resultado y descargarlo para usarlo en productos, impresos o campañas.",
    en: "Generate QR codes from links, text, emails, or contact data so users can access content quickly from mobile devices. This QR generator runs in the browser, lets you preview output, and download images for products, print materials, or campaigns.",
  },
  load: () => import("./QrCodeTool"),
};
