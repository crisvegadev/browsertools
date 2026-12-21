import type { BilingualSeoContent } from "@/tools/seo";

const PLAIN = "hello world";
const BASE85 = "Xk~0{Zy<MXa%^M";
const ASCII85 = "<~BOu!rD]j7BEbo7~>";
const BASE32 = "NBSWY3DPEB3W64TMMQ======";
const BASE58 = "StV1DL6CwTryKyV";

export const baseEncodingsSeoContent: BilingualSeoContent = {
  en: {
    intro:
      "Encode text to Base32, Base32hex, Base58, Base85 or Ascii85, or decode it back, in one place. Choose the encoding, switch between encode and decode, and the result updates as you type. Decoding runs locally in your browser, so tokens, keys and payloads are never uploaded.",
    sections: [
      {
        heading: "Base85 decoder: RFC 1924 vs Ascii85",
        paragraphs: [
          "\"Base85\" names two different alphabets, and a Base85 decode only works with the right one. Base85 (RFC 1924) uses 0-9, A-Z, a-z and 23 symbols such as ! # $ % & and ~; it is the same alphabet as Python's base64.b85encode and Git's binary patches. Ascii85 (Adobe) uses the 85 characters from ! to u, writes z for four zero bytes, and is usually wrapped in <~ and ~>, as in PostScript and PDF streams.",
          "If a string starts with <~ or contains only characters between ! and u, pick Ascii85; otherwise try Base85 (RFC 1924). The decoder ignores whitespace and line breaks, the <~ ~> delimiters are optional for Ascii85, and an invalid character is reported by name instead of producing garbage. ZeroMQ's Z85 uses yet another alphabet and is not supported.",
        ],
        example: [
          { label: "Text", code: PLAIN },
          { label: "Base85 (RFC 1924)", code: BASE85 },
          { label: "Ascii85 (Adobe)", code: ASCII85 },
        ],
      },
      {
        heading: "Base32 and Base58 for IDs and keys",
        paragraphs: [
          "Base32 (RFC 4648) uses A-Z and 2-7 and pads with = to a multiple of eight characters; it is the format of TOTP secrets in authenticator apps. Base32hex uses 0-9 and A-V instead, which keeps the sort order of the original bytes. Decoding is case-insensitive and trailing = padding is optional.",
          "Base58 is the Bitcoin alphabet: it drops 0, O, I and l so that a value copied by hand cannot be misread, and it never pads. The tool encodes raw Base58 only; it does not add or verify the Base58Check checksum used in Bitcoin addresses.",
        ],
        example: [
          { label: "Base32", code: BASE32 },
          { label: "Base58 (Bitcoin)", code: BASE58 },
        ],
      },
    ],
    howTo: [
      { name: "Pick the encoding", text: "Choose Base32, Base32hex, Base58, Base85 (RFC 1924) or Ascii85 (Adobe)." },
      { name: "Choose encode or decode", text: "Switch the mode, then paste your text or encoded string into the input." },
      { name: "Copy the result", text: "The output updates as you type; copy it with the copy button." },
    ],
    faq: [
      {
        question: "How do I decode Base85?",
        answer:
          "Select decode, choose Base85 (RFC 1924) or Ascii85 (Adobe) and paste the string. If you see an invalid character error, the string probably uses the other Base85 alphabet.",
      },
      {
        question: "What is the difference between Base64 and Base85?",
        answer:
          "Base64 turns every 3 bytes into 4 characters (about 33% larger); Base85 turns every 4 bytes into 5 characters (about 25% larger), so it is more compact. For Base64, use the separate Base64 tool on browsertools.dev.",
      },
      {
        question: "Can I decode binary data such as images?",
        answer:
          "The decoded bytes are shown as UTF-8 text, so the tool is meant for text payloads. Binary data decodes, but bytes that are not valid UTF-8 appear as replacement characters (�) and cannot be copied back as a file.",
      },
      {
        question: "Are my strings uploaded?",
        answer:
          "No. Encoding and decoding happen in your browser with JavaScript. Nothing is sent to a server and no account is needed.",
      },
    ],
  },
  es: {
    intro:
      "Codifica texto a Base32, Base32hex, Base58, Base85 o Ascii85, o decodifícalo de vuelta, en un solo lugar. Elige la codificación, cambia entre encode y decode, y el resultado se actualiza mientras escribes. Todo corre en tu navegador, así que tus tokens, claves y payloads nunca se suben.",
    sections: [
      {
        heading: "Decodificador Base85: RFC 1924 vs Ascii85",
        paragraphs: [
          "\"Base85\" nombra dos alfabetos distintos, y decodificar Base85 solo funciona con el correcto. Base85 (RFC 1924) usa 0-9, A-Z, a-z y 23 símbolos como ! # $ % & y ~; es el mismo alfabeto que base64.b85encode de Python y los parches binarios de Git. Ascii85 (Adobe) usa los 85 caracteres de ! a u, escribe z para cuatro bytes en cero y suele ir entre <~ y ~>, como en PostScript y en los streams de PDF.",
          "Si la cadena empieza con <~ o solo tiene caracteres entre ! y u, elige Ascii85; si no, prueba Base85 (RFC 1924). El decodificador ignora espacios y saltos de línea, los delimitadores <~ ~> son opcionales en Ascii85, y un carácter inválido se reporta por nombre en lugar de devolver basura. Z85 de ZeroMQ usa otro alfabeto y no está soportado.",
        ],
        example: [
          { label: "Texto", code: PLAIN },
          { label: "Base85 (RFC 1924)", code: BASE85 },
          { label: "Ascii85 (Adobe)", code: ASCII85 },
        ],
      },
      {
        heading: "Base32 y Base58 para IDs y claves",
        paragraphs: [
          "Base32 (RFC 4648) usa A-Z y 2-7 y rellena con = hasta un múltiplo de ocho caracteres; es el formato de los secretos TOTP de las apps de autenticación. Base32hex usa 0-9 y A-V, lo que conserva el orden de los bytes originales. Al decodificar no importan mayúsculas o minúsculas y el relleno = final es opcional.",
          "Base58 es el alfabeto de Bitcoin: quita 0, O, I y l para que un valor copiado a mano no se confunda, y nunca usa relleno. La herramienta codifica Base58 puro; no agrega ni verifica el checksum Base58Check de las direcciones de Bitcoin.",
        ],
        example: [
          { label: "Base32", code: BASE32 },
          { label: "Base58 (Bitcoin)", code: BASE58 },
        ],
      },
    ],
    howTo: [
      { name: "Elige la codificación", text: "Elige Base32, Base32hex, Base58, Base85 (RFC 1924) o Ascii85 (Adobe)." },
      { name: "Elige encode o decode", text: "Cambia el modo y pega tu texto o la cadena codificada en la entrada." },
      { name: "Copia el resultado", text: "La salida se actualiza mientras escribes; cópiala con el botón de copiar." },
    ],
    faq: [
      {
        question: "¿Cómo decodifico Base85?",
        answer:
          "Selecciona decode, elige Base85 (RFC 1924) o Ascii85 (Adobe) y pega la cadena. Si ves un error de carácter inválido, la cadena probablemente usa el otro alfabeto Base85.",
      },
      {
        question: "¿Qué diferencia hay entre Base64 y Base85?",
        answer:
          "Base64 convierte cada 3 bytes en 4 caracteres (unos 33% más grande); Base85 convierte cada 4 bytes en 5 caracteres (unos 25% más grande), así que es más compacto. Para Base64, usa la herramienta Base64 de browsertools.dev.",
      },
      {
        question: "¿Puedo decodificar datos binarios como imágenes?",
        answer:
          "Los bytes decodificados se muestran como texto UTF-8, así que la herramienta está pensada para texto. Los datos binarios se decodifican, pero los bytes que no son UTF-8 válido aparecen como caracteres de reemplazo (�) y no se pueden copiar de vuelta como archivo.",
      },
      {
        question: "¿Se suben mis cadenas?",
        answer:
          "No. La codificación y decodificación ocurren en tu navegador con JavaScript. No se envía nada a un servidor y no necesitas cuenta.",
      },
    ],
  },
};
