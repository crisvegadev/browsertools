import type { BilingualSeoContent } from "@/tools/seo";

const SAMPLE_JSON = `{
  "store": {
    "book": [
      { "title": "The Hobbit", "author": "Tolkien", "price": 12.99 },
      { "title": "Clean Code", "author": "Martin", "price": 29.99 },
      { "title": "Dune", "author": "Herbert", "price": 15.5 }
    ],
    "bicycle": { "color": "red", "price": 199 }
  }
}`;

const SAMPLE_QUERIES = `$.store.book[*].title   →  ["The Hobbit", "Clean Code", "Dune"]
$.store.book[0].author   →  ["Tolkien"]
$.store.book[-1].price   →  [15.5]
$.store['bicycle'].color →  ["red"]
$.store.*.price          →  [199]`;

export const jsonPathSeoContent: BilingualSeoContent = {
  en: {
    intro:
      "Test JSONPath expressions online against your own JSON and see the matches as you type. Your data is evaluated in your browser, so API responses with personal or internal data never leave your machine.",
    sections: [
      {
        heading: "JSONPath syntax with examples",
        paragraphs: [
          "A JSONPath expression starts at the root ($) and walks down the document: .key reads a property, [0] reads an array item, [-1] reads the last item, ['key with spaces'] reads a property whose name is not a plain identifier, and * matches every item of an array or every value of an object.",
          "The evaluator always returns a list of matches, which makes it easy to see when a path matches nothing, one value, or many.",
        ],
        example: [
          { label: "JSON", code: SAMPLE_JSON },
          { label: "Expressions and results", code: SAMPLE_QUERIES },
        ],
      },
      {
        heading: "When to use a JSONPath evaluator",
        paragraphs: [
          "Use it to find the path to a value inside a large API response before writing code, to check a selector for a monitoring rule, an API gateway or a test assertion, or to explain the shape of a payload to a teammate.",
          "This evaluator supports the core JSONPath operators: dot and bracket notation, quoted keys, positive and negative array indexes and the * wildcard. Recursive descent (..), filters ([?(@.price > 10)]) and slices are not supported yet.",
        ],
      },
    ],
    howTo: [
      { name: "Paste your JSON", text: "Paste a JSON document or an API response into the input panel." },
      { name: "Write a path", text: "Type a JSONPath expression such as $.store.book[*].title." },
      { name: "Read the matches", text: "The matching values appear instantly; copy them with one click." },
    ],
    faq: [
      {
        question: "What is JSONPath?",
        answer:
          "JSONPath is a query language for JSON, similar to XPath for XML. An expression such as $.users[0].email describes where a value lives inside a nested document.",
      },
      {
        question: "How do I get all values of a field in an array?",
        answer:
          "Use the * wildcard on the array: $.store.book[*].title returns the title of every book. The result is a list with one entry per match.",
      },
      {
        question: "How do I read a key with spaces or dashes?",
        answer:
          "Use bracket notation with quotes: $['first name'] or $.headers['content-type'].",
      },
      {
        question: "Is my JSON sent to a server?",
        answer:
          "No. Parsing and evaluation run entirely in your browser, so the JSON you paste stays on your device.",
      },
    ],
  },
  es: {
    intro:
      "Prueba expresiones JSONPath en línea contra tu propio JSON y ve los resultados mientras escribes. Todo se evalúa en tu navegador, así que las respuestas de APIs con datos personales o internos nunca salen de tu equipo.",
    sections: [
      {
        heading: "Sintaxis de JSONPath con ejemplos",
        paragraphs: [
          "Una expresión JSONPath empieza en la raíz ($) y baja por el documento: .clave lee una propiedad, [0] lee un elemento de un arreglo, [-1] lee el último elemento, ['clave con espacios'] lee una propiedad cuyo nombre no es un identificador simple, y * toma todos los elementos de un arreglo o todos los valores de un objeto.",
          "El evaluador siempre devuelve una lista de resultados, así que es fácil ver si una ruta no encuentra nada, encuentra un valor o varios.",
        ],
        example: [
          { label: "JSON", code: SAMPLE_JSON },
          { label: "Expresiones y resultados", code: SAMPLE_QUERIES },
        ],
      },
      {
        heading: "Cuándo usar un evaluador JSONPath",
        paragraphs: [
          "Úsalo para encontrar la ruta a un valor dentro de una respuesta grande de una API antes de escribir código, para probar un selector de una regla de monitoreo, un API gateway o una aserción de test, o para explicarle a alguien del equipo la forma de un payload.",
          "Este evaluador soporta los operadores básicos de JSONPath: notación de punto y de corchetes, claves entre comillas, índices positivos y negativos y el comodín *. El descenso recursivo (..), los filtros ([?(@.price > 10)]) y los rangos todavía no están soportados.",
        ],
      },
    ],
    howTo: [
      { name: "Pega tu JSON", text: "Pega un documento JSON o la respuesta de una API en el panel de entrada." },
      { name: "Escribe una ruta", text: "Escribe una expresión JSONPath como $.store.book[*].title." },
      { name: "Revisa los resultados", text: "Los valores que coinciden aparecen al instante; cópialos con un clic." },
    ],
    faq: [
      {
        question: "¿Qué es JSONPath?",
        answer:
          "JSONPath es un lenguaje de consultas para JSON, parecido a XPath para XML. Una expresión como $.users[0].email describe dónde está un valor dentro de un documento anidado.",
      },
      {
        question: "¿Cómo obtengo todos los valores de un campo en un arreglo?",
        answer:
          "Usa el comodín * sobre el arreglo: $.store.book[*].title devuelve el título de cada libro. El resultado es una lista con un elemento por coincidencia.",
      },
      {
        question: "¿Cómo leo una clave con espacios o guiones?",
        answer: "Usa notación de corchetes con comillas: $['first name'] o $.headers['content-type'].",
      },
      {
        question: "¿Se envía mi JSON a un servidor?",
        answer:
          "No. El parseo y la evaluación corren completamente en tu navegador, así que el JSON que pegas se queda en tu dispositivo.",
      },
    ],
  },
};
