import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "hash-generator",
  id: "hash",
  category: "generators",
  hasExample: true,
  icon: "HSH",
  name: { es: "Generador de Hash (SHA-2)", en: "Hash Generator (SHA-2)" },
  shortName: { es: "Hash", en: "Hash" },
  description: {
    es: "Genera hashes SHA-256, SHA-384 y SHA-512 con Web Crypto, 100% local.",
    en: "Generate SHA-256, SHA-384 and SHA-512 hashes with Web Crypto, 100% local.",
  },
  keywords: {
    es: ["hash", "sha", "sha256", "sha384", "sha512", "web crypto", "checksum", "sha-2", "sha2 online", "sha-256 online", "generador de hash", "generador sha256", "hash de archivo"],
    en: ["hash", "sha", "sha256", "sha384", "sha512", "web crypto", "checksum", "sha-2", "sha-2 online", "sha2 online", "sha 2 generator", "hash generator", "sha256 generator", "hash password generator", "file hash"],
  },
  longDescription: {
    es: "Genera hashes criptográficos SHA-256, SHA-384 y SHA-512 para verificar integridad de archivos, cadenas y payloads. Este generador de hash en navegador te ayuda a comparar checksums, depurar firmas y validar contenido sin depender de comandos de terminal o servicios externos.",
    en: "Generate SHA-256, SHA-384, and SHA-512 cryptographic hashes to verify integrity of files, strings, and payloads. This in-browser hash generator helps you compare checksums, debug signatures, and validate content without relying on terminal commands or external services.",
  },
  seoTitle: {
    es: "Generador de hash SHA-256 – SHA-2 online",
    en: "SHA-256 Hash Generator – SHA-2 Online",
  },
  seoDescription: {
    es: "Generador SHA-2 online: calcula hashes SHA-256, SHA-384 y SHA-512 de texto o archivos con Web Crypto. Todo corre en tu navegador, sin subir nada.",
    en: "SHA-2 online hash generator: get SHA-256, SHA-384 and SHA-512 hashes of text or files with Web Crypto. Runs in your browser, nothing is uploaded.",
  },
  load: () => import("./HashTool"),
};
