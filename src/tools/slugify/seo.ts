import type { BilingualSeoContent } from "@/tools/seo";

const SAMPLE_INPUT_EN = `Hello World! What's new in 2026?
Crème brûlée à la Straße
node.js 22 release_notes`;

const SAMPLE_OUTPUT_EN = `hello-world-whats-new-in-2026
creme-brulee-a-la-strasse
node-js-22-release-notes`;

const SAMPLE_INPUT_ES = `Cómo Funciona el Código QR — Guía 2026
Crème brûlée à la Straße
node.js 22 release_notes`;

const SAMPLE_OUTPUT_ES = `como-funciona-el-codigo-qr-guia-2026
creme-brulee-a-la-strasse
node-js-22-release-notes`;

const JS_SNIPPET = `function slugify(text) {
  return text
    .normalize("NFKD")                // split "é" into "e" + accent
    .replace(/[\\u0300-\\u036f]/g, "") // drop the accents
    .replace(/['’]/g, "")             // "What's" -> "Whats"
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")      // everything else becomes "-"
    .replace(/^-+|-+$/g, "");         // trim leading/trailing dashes
}

slugify("Hello World! What's new in 2026?");
// "hello-world-whats-new-in-2026"`;

export const slugifySeoContent: BilingualSeoContent = {
  en: {
    intro:
      "Type or paste any title and get a clean, URL-safe slug as you type. Pick the separator (-, _ or .), keep or drop uppercase, and choose strict mode for slugs made only of a-z and 0-9. Everything runs in your browser, so drafts and unpublished titles never leave your device.",
    sections: [
      {
        heading: "What is slugify?",
        paragraphs: [
          "To slugify a string means turning human text into the readable part of a URL, like /blog/hello-world. Accents are removed (é becomes e), letters that have no accent to strip are transliterated (ß becomes ss, æ becomes ae, ø becomes o), apostrophes disappear so \"What's\" stays one word, and spaces and punctuation collapse into a single separator with no leading or trailing dashes.",
          "Strict mode, on by default, replaces every character outside a-z and 0-9 with the separator. Turn it off to keep dots, dashes and underscores that are already in the text: \"node.js 22 release_notes\" becomes node.js-22-release_notes instead of node-js-22-release-notes. Characters with no Latin equivalent, such as emoji or Cyrillic, are removed rather than transliterated.",
        ],
        example: [
          { label: "Input", code: SAMPLE_INPUT_EN },
          { label: "Slug (separator -, lowercase, strict)", code: SAMPLE_OUTPUT_EN },
        ],
      },
      {
        heading: "How to slugify a string in JavaScript",
        paragraphs: [
          "If you need the same result in your own code, the core of a JavaScript slugify function is Unicode normalization: normalize(\"NFKD\") splits accented letters into a base letter plus a combining mark, and a regular expression removes the marks. After that, lowercase the string and replace every run of other characters with a dash.",
          "The snippet below covers accents, apostrophes and punctuation with no dependencies. It does not transliterate letters like ß or ø; the tool on this page does, so use it to check edge cases or to slugify a batch of titles by hand.",
        ],
        example: [{ label: "slugify.js", code: JS_SNIPPET }],
      },
    ],
    howTo: [
      { name: "Paste your text", text: "Type or paste a title, product name or heading into the input box." },
      {
        name: "Choose the options",
        text: "Pick the separator (-, _ or .), toggle lowercase, and keep strict mode on for a-z and 0-9 only.",
      },
      { name: "Copy the slug", text: "The slug updates as you type; copy it with the copy button." },
    ],
    faq: [
      {
        question: "What does slugify mean?",
        answer:
          "Slugify means converting text into a slug: a lowercase, URL-friendly string where accents and symbols are removed and words are joined by a separator, for example \"Hello World!\" becomes hello-world.",
      },
      {
        question: "Should I use dashes or underscores in URL slugs?",
        answer:
          "Use dashes for URLs. Google's URL guidelines recommend hyphens to separate words. Underscores and dots are available in the tool for file names, IDs and other identifiers.",
      },
      {
        question: "Does it handle accents and non-English letters?",
        answer:
          "Yes for Latin scripts: accents are stripped and letters such as ß, æ, œ, ø, đ, ł and þ are transliterated. Scripts without a Latin equivalent, such as Cyrillic, Greek or CJK, and emoji are removed, not transliterated.",
      },
      {
        question: "Is my text sent to a server?",
        answer:
          "No. The slug is generated locally in your browser with JavaScript. Nothing is uploaded and you do not need an account.",
      },
    ],
  },
  es: {
    intro:
      "Escribe o pega cualquier título y obtén un slug limpio y seguro para URLs mientras escribes. Elige el separador (-, _ o .), conserva o quita las mayúsculas y activa el modo estricto para slugs solo con a-z y 0-9. Todo corre en tu navegador, así que tus borradores y títulos sin publicar nunca salen de tu dispositivo.",
    sections: [
      {
        heading: "¿Qué es slugify?",
        paragraphs: [
          "Hacer slugify de un texto significa convertirlo en la parte legible de una URL, como /blog/hola-mundo. Se quitan los acentos (é pasa a e), las letras que no tienen acento que quitar se transliteran (ß pasa a ss, æ a ae, ø a o), los apóstrofos desaparecen para que \"What's\" quede como una palabra, y los espacios y signos se unen en un solo separador, sin guiones al inicio ni al final.",
          "El modo estricto, activado por defecto, reemplaza todo lo que no sea a-z o 0-9 por el separador. Desactívalo para conservar los puntos, guiones y guiones bajos que ya tenga el texto: \"node.js 22 release_notes\" queda como node.js-22-release_notes en lugar de node-js-22-release-notes. Los caracteres sin equivalente latino, como emojis o cirílico, se eliminan en vez de transliterarse.",
        ],
        example: [
          { label: "Entrada", code: SAMPLE_INPUT_ES },
          { label: "Slug (separador -, minúsculas, estricto)", code: SAMPLE_OUTPUT_ES },
        ],
      },
      {
        heading: "Cómo hacer slugify de un string en JavaScript",
        paragraphs: [
          "Si necesitas el mismo resultado en tu código, la base de una función slugify en JavaScript es la normalización Unicode: normalize(\"NFKD\") separa cada letra acentuada en la letra base más una marca combinable, y una expresión regular quita esas marcas. Después pasas el texto a minúsculas y reemplazas cada grupo de otros caracteres por un guion.",
          "El fragmento de abajo cubre acentos, apóstrofos y signos sin dependencias. No translitera letras como ß u ø; la herramienta de esta página sí lo hace, así que úsala para revisar casos raros o para generar slugs de varios títulos a mano.",
        ],
        example: [{ label: "slugify.js", code: JS_SNIPPET }],
      },
    ],
    howTo: [
      { name: "Pega tu texto", text: "Escribe o pega un título, nombre de producto o encabezado en el cuadro de entrada." },
      {
        name: "Elige las opciones",
        text: "Elige el separador (-, _ o .), activa o desactiva las minúsculas y deja el modo estricto para usar solo a-z y 0-9.",
      },
      { name: "Copia el slug", text: "El slug se actualiza mientras escribes; cópialo con el botón de copiar." },
    ],
    faq: [
      {
        question: "¿Qué significa slugify?",
        answer:
          "Slugify significa convertir un texto en un slug: una cadena en minúsculas, apta para URLs, sin acentos ni símbolos y con las palabras unidas por un separador. Por ejemplo, \"¡Hola Mundo!\" queda como hola-mundo.",
      },
      {
        question: "¿Uso guiones o guiones bajos en los slugs de URL?",
        answer:
          "Usa guiones en las URLs. Las guías de URLs de Google recomiendan guiones para separar palabras. El guion bajo y el punto están disponibles en la herramienta para nombres de archivo, IDs y otros identificadores.",
      },
      {
        question: "¿Funciona con acentos y letras como la ñ?",
        answer:
          "Sí con alfabetos latinos: se quitan los acentos y la tilde de la ñ (queda n), y letras como ß, æ, œ, ø, đ, ł y þ se transliteran. Los alfabetos sin equivalente latino, como cirílico, griego o CJK, y los emojis se eliminan, no se transliteran.",
      },
      {
        question: "¿Se envía mi texto a un servidor?",
        answer:
          "No. El slug se genera localmente en tu navegador con JavaScript. No se sube nada y no necesitas cuenta.",
      },
    ],
  },
};
