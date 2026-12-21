import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "image-base64",
  id: "image-base64",
  category: "encoders",
  icon: "IMG",
  name: {
    es: "Imagen a Base64",
    en: "Image to Base64",
  },
  shortName: {
    es: "IMG64",
    en: "IMG64",
  },
  description: {
    es: "Convierte imágenes a data URI Base64 sin subirlas a ningún servidor.",
    en: "Convert images to Base64 data URIs without uploading to any server.",
  },
  keywords: {
    es: ["imagen", "base64", "data uri", "convertir", "png", "jpg", "svg"],
    en: ["image", "base64", "data uri", "convert", "png", "jpg", "svg"],
  },
  longDescription: {
    es: "Una data URI Base64 embebe el contenido del archivo directamente en el código (data:image/png;base64,iVBOR...), evitando peticiones HTTP extra. Útil para inlinear iconos en CSS/HTML, incrustar imágenes pequeñas en emails o snippets portables. Todo ocurre en tu navegador: las imágenes nunca se suben a ningún servidor.",
    en: "A Base64 data URI embeds file contents directly into your code (data:image/png;base64,iVBOR...), avoiding extra HTTP requests. Handy for inlining icons in CSS/HTML, embedding small images in emails or portable snippets. Everything happens in your browser: images are never uploaded to any server.",
  },
  load: () => import("./ImageBase64Tool"),
};
