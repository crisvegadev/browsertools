import type { BilingualSeoContent } from "@/tools/seo";

const V4_OUTPUT = `030e0ccc-d11f-4414-b8bd-3b7c40340f10
5d72cf3c-fb02-4b2c-bbcb-88031eaa8a16
72a5c052-fe8a-49d9-af8c-b1995031df7a`;

const V7_OUTPUT = `01a27530-5e21-72b6-9dcc-4b6ab4061523
01a27530-5e21-7877-b593-bdc8e9743709
01a27530-5e21-795b-9c48-a7f5ab92bdd3`;

const V7_DECODED = "01a275305e21 (hex) = 1797262433825 ms = 2026-12-14T15:33:53.825Z";

export const uuidSeoContent: BilingualSeoContent = {
  en: {
    intro:
      "Generate random UUIDs in version 4 or version 7, from 1 to 500 at a time, and copy one or the whole list. The UUIDs are generated in your browser with the Web Crypto API, so nothing is requested from or logged by a server.",
    sections: [
      {
        heading: "Random UUID generator: v4 or v7",
        paragraphs: [
          "A UUID v4 is 122 random bits plus the version and variant markers, written as 36 characters in the 8-4-4-4-12 format. This tool creates v4 UUIDs with crypto.randomUUID, the same function Node.js and modern browsers expose, so the values are cryptographically random. Notice the 4 at the start of the third group: that is the version.",
          "A UUID v7 starts with a 48-bit Unix timestamp in milliseconds, followed by random bits from crypto.getRandomValues. UUIDs generated later sort after earlier ones, which keeps database index inserts close together and makes v7 a good primary key for PostgreSQL, MySQL and event logs. You can read the creation time straight from the first 12 hex digits.",
        ],
        example: [
          { label: "UUID v4 (count 3)", code: V4_OUTPUT },
          { label: "UUID v7 (count 3, same millisecond)", code: V7_OUTPUT },
          { label: "v7 timestamp", code: V7_DECODED },
        ],
      },
      {
        heading: "UUID generation in bulk",
        paragraphs: [
          "Set the count to any number from 1 to 500 and the list regenerates instantly. Copy all puts every UUID on its own line, ready to paste into a SQL seed file, a fixture, a CSV or a test. A badge checks the batch for duplicates; with 122 random bits a v4 collision is so unlikely that it should always read no collisions.",
          "The output is lowercase with hyphens, as RFC 9562 recommends. The tool does not generate v1, v3 or v5 UUIDs and has no uppercase or no-hyphen option. If you need a shorter, URL-friendly ID instead of a UUID, browsertools.dev also has a Nano ID generator.",
        ],
      },
    ],
    howTo: [
      { name: "Choose the version", text: "Select UUID v4 for fully random IDs or UUID v7 for time-ordered IDs." },
      {
        name: "Set the count",
        text: "Enter how many UUIDs you need, from 1 to 500. The list updates as you type.",
      },
      { name: "Copy them", text: "Copy a single UUID from its row or use Copy all to get the whole list, one per line." },
    ],
    faq: [
      {
        question: "Should I use UUID v4 or v7?",
        answer:
          "Use v4 when the ID must not reveal anything, such as public tokens. Use v7 for database primary keys and logs, where time ordering helps index performance; keep in mind it exposes the creation time.",
      },
      {
        question: "Are these UUIDs really random?",
        answer:
          "Yes. v4 uses crypto.randomUUID and v7 fills its random part with crypto.getRandomValues, both cryptographically secure random sources in your browser.",
      },
      {
        question: "Can two generated UUIDs be the same?",
        answer:
          "In practice, no. A v4 has 122 random bits, and a v7 has 74 random bits per millisecond. The tool also checks each batch and shows a badge if any duplicate appears.",
      },
      {
        question: "Are the UUIDs generated on a server?",
        answer:
          "No. This UUID generator runs entirely in your browser. Nothing is sent to a server and there is no sign-up.",
      },
    ],
  },
  es: {
    intro:
      "Genera UUIDs aleatorios en versión 4 o versión 7, de 1 a 500 a la vez, y copia uno o la lista completa. Los UUIDs se generan en tu navegador con la API Web Crypto, así que ningún servidor los crea ni los registra.",
    sections: [
      {
        heading: "Generador de UUID aleatorios: v4 o v7",
        paragraphs: [
          "Un UUID v4 tiene 122 bits aleatorios más los marcadores de versión y variante, escritos como 36 caracteres en formato 8-4-4-4-12. Esta herramienta crea UUIDs v4 con crypto.randomUUID, la misma función que exponen Node.js y los navegadores modernos, así que los valores son criptográficamente aleatorios. Fíjate en el 4 al inicio del tercer grupo: es la versión.",
          "Un UUID v7 empieza con una marca de tiempo Unix de 48 bits en milisegundos, seguida de bits aleatorios de crypto.getRandomValues. Los UUIDs generados después se ordenan después de los anteriores, lo que mantiene juntas las inserciones en los índices y hace del v7 una buena llave primaria para PostgreSQL, MySQL y logs de eventos. Puedes leer la hora de creación directamente en los primeros 12 dígitos hexadecimales.",
        ],
        example: [
          { label: "UUID v4 (cantidad 3)", code: V4_OUTPUT },
          { label: "UUID v7 (cantidad 3, mismo milisegundo)", code: V7_OUTPUT },
          { label: "Marca de tiempo del v7", code: V7_DECODED },
        ],
      },
      {
        heading: "Generación de UUID en lote",
        paragraphs: [
          "Elige una cantidad de 1 a 500 y la lista se regenera al instante. Copiar todo pone cada UUID en su propia línea, listo para pegarlo en un seed de SQL, un fixture, un CSV o una prueba. Una etiqueta revisa el lote en busca de duplicados; con 122 bits aleatorios una colisión de v4 es tan improbable que siempre debería indicar sin colisiones.",
          "La salida va en minúsculas y con guiones, como recomienda el RFC 9562. La herramienta no genera UUIDs v1, v3 ni v5, y no tiene opción de mayúsculas ni de quitar guiones. Si necesitas un ID más corto y apto para URLs en lugar de un UUID, browsertools.dev también tiene un generador de Nano ID.",
        ],
      },
    ],
    howTo: [
      { name: "Elige la versión", text: "Selecciona UUID v4 para IDs totalmente aleatorios o UUID v7 para IDs ordenados por tiempo." },
      {
        name: "Indica la cantidad",
        text: "Escribe cuántos UUIDs necesitas, de 1 a 500. La lista se actualiza mientras escribes.",
      },
      { name: "Cópialos", text: "Copia un UUID desde su fila o usa Copiar todo para obtener la lista completa, uno por línea." },
    ],
    faq: [
      {
        question: "¿Uso UUID v4 o v7?",
        answer:
          "Usa v4 cuando el ID no deba revelar nada, como en tokens públicos. Usa v7 para llaves primarias y logs, donde el orden por tiempo ayuda al rendimiento de los índices; ten en cuenta que expone la hora de creación.",
      },
      {
        question: "¿Estos UUIDs son realmente aleatorios?",
        answer:
          "Sí. El v4 usa crypto.randomUUID y el v7 llena su parte aleatoria con crypto.getRandomValues, ambas fuentes aleatorias criptográficamente seguras de tu navegador.",
      },
      {
        question: "¿Pueden salir dos UUIDs iguales?",
        answer:
          "En la práctica, no. Un v4 tiene 122 bits aleatorios y un v7 tiene 74 bits aleatorios por milisegundo. Además, la herramienta revisa cada lote y muestra una etiqueta si aparece algún duplicado.",
      },
      {
        question: "¿Los UUIDs se generan en un servidor?",
        answer:
          "No. Este generador de UUID corre completamente en tu navegador. No se envía nada a un servidor y no necesitas registrarte.",
      },
    ],
  },
};
