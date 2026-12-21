import type { BilingualSeoContent } from "@/tools/seo";

const SAMPLE_FIELDS = `id     Row index
name   Full name
email  Email
plan   One of (choices): free,pro,team
age    Integer (min/max): 18, 80

rows: 3   seed: seed-42   table: users`;

const SAMPLE_SQL = `INSERT INTO "users" ("id", "name", "email", "plan", "age") VALUES
  (1, 'John Lamarr', 'radia.gomez@acme.net', 'free', 32),
  (2, 'Frances Johnson', 'john.lovelace@acme.dev', 'team', 67),
  (3, 'Sebastian Lamarr', 'guido.allen@mail.co', 'pro', 45);`;

const SAMPLE_CSV = `id,name,email,plan,age
1,John Lamarr,radia.gomez@acme.net,free,32
2,Frances Johnson,john.lovelace@acme.dev,team,67
3,Sebastian Lamarr,guido.allen@mail.co,pro,45`;

export const mockDataSeoContent: BilingualSeoContent = {
  en: {
    intro:
      "Define your columns, pick a type for each one and this mock data generator builds a fake data set as JSON, CSV or SQL INSERT statements. Everything is generated locally in your browser, so you can create test fixtures without an account or an upload.",
    sections: [
      {
        heading: "Build a mock data set in seconds",
        paragraphs: [
          "Each field has a name and a type. There are 25 types: UUID-style IDs, NanoID, row index, first, last and full names, emails, usernames, phones, cities, countries, companies, job titles, lorem words, sentences and paragraphs, integers and floats with a min/max range, booleans, dates, ISO datetimes, IPv4 addresses, URLs, hex colors and a \"one of\" type that picks from your own comma-separated choices.",
          "Choose how many rows you need (up to 10,000) and the output format. In SQL mode you also set the table name, and the tool quotes identifiers and escapes single quotes in values, so the INSERT is ready to paste into a seed script or a database console.",
        ],
        example: [
          { label: "Fields", code: SAMPLE_FIELDS },
          { label: "SQL output", code: SAMPLE_SQL },
          { label: "Same data as CSV", code: SAMPLE_CSV },
        ],
      },
      {
        heading: "Reproducible fake data with a seed",
        paragraphs: [
          "The generator uses a seeded pseudo-random function, so the same seed, fields and row count always produce exactly the same rows. Commit the seed next to your tests and anyone on the team can regenerate the fixture byte for byte; change the seed to get a fresh data set.",
          "The values are realistic-looking but fictional: names come from a fixed list of computing pioneers and common surnames, emails use example domains, and phones follow a +1 format. Each column is generated on its own, so an email does not match the name in the same row. If you are used to Mockaroo, think of this as a lighter mock data tool with no sign-up: it has no regex fields, foreign keys or custom formulas.",
        ],
      },
    ],
    howTo: [
      {
        name: "Define your fields",
        text: "Edit the default columns or add new ones, choose a type for each and fill in min/max or choices where needed.",
      },
      {
        name: "Set rows, seed and format",
        text: "Choose the number of rows, type a seed for reproducible output and pick JSON, CSV or SQL (with a table name).",
      },
      { name: "Copy the data", text: "The output updates as you edit. Copy it with one click and paste it into your fixture, seed file or API mock." },
    ],
    faq: [
      {
        question: "What output formats does the mock data generator support?",
        answer:
          "JSON (a pretty-printed array of objects), CSV with a header row and RFC-style quoting, and a single multi-row SQL INSERT INTO statement for the table name you choose.",
      },
      {
        question: "How many rows can I generate?",
        answer:
          "Up to 10,000 rows per data set. Larger values are capped at 10,000 so the page stays responsive.",
      },
      {
        question: "Why do I get the same data every time?",
        answer:
          "Because the output is seeded. The same seed, fields and row count always give the same rows, which keeps test fixtures stable. Change the seed to get different values.",
      },
      {
        question: "Is this a Mockaroo alternative?",
        answer:
          "For quick fake data, yes: you define typed columns and export JSON, CSV or SQL without an account, and nothing leaves your browser. It does not cover advanced Mockaroo features such as formulas, regex patterns or related tables.",
      },
    ],
  },
  es: {
    intro:
      "Define tus columnas, elige un tipo para cada una y este generador de datos mock arma un conjunto de datos falsos en JSON, CSV o sentencias SQL INSERT. Todo se genera en tu navegador, así que puedes crear fixtures de prueba sin cuenta y sin subir nada.",
    sections: [
      {
        heading: "Crea un conjunto de datos mock en segundos",
        paragraphs: [
          "Cada campo tiene un nombre y un tipo. Hay 25 tipos: IDs con forma de UUID, NanoID, índice de fila, nombre, apellido y nombre completo, correos, usernames, teléfonos, ciudades, países, empresas, puestos, palabras, frases y párrafos lorem, enteros y flotantes con rango min/max, booleanos, fechas, fechas y horas ISO, direcciones IPv4, URLs, colores hex y un tipo \"one of\" que elige entre tus propias opciones separadas por comas.",
          "Elige cuántas filas necesitas (hasta 10,000) y el formato de salida. En modo SQL también defines el nombre de la tabla, y la herramienta pone comillas a los identificadores y escapa las comillas simples de los valores, así que el INSERT queda listo para pegar en un script de seed o en la consola de tu base de datos.",
        ],
        example: [
          { label: "Campos", code: SAMPLE_FIELDS },
          { label: "Salida SQL", code: SAMPLE_SQL },
          { label: "Los mismos datos en CSV", code: SAMPLE_CSV },
        ],
      },
      {
        heading: "Datos falsos reproducibles con una semilla",
        paragraphs: [
          "El generador usa una función pseudoaleatoria con semilla, así que la misma semilla, los mismos campos y el mismo número de filas siempre producen exactamente las mismas filas. Guarda la semilla junto a tus tests y cualquiera del equipo puede regenerar el fixture idéntico; cambia la semilla para obtener datos nuevos.",
          "Los valores parecen reales pero son ficticios: los nombres salen de una lista fija de pioneros de la computación y apellidos comunes, los correos usan dominios de ejemplo y los teléfonos siguen el formato +1. Cada columna se genera por separado, así que el correo no coincide con el nombre de la misma fila. Si conoces Mockaroo, piensa en esto como una herramienta de datos mock más ligera y sin registro: no tiene campos regex, llaves foráneas ni fórmulas.",
        ],
      },
    ],
    howTo: [
      {
        name: "Define tus campos",
        text: "Edita las columnas por defecto o agrega nuevas, elige un tipo para cada una y llena min/max u opciones cuando haga falta.",
      },
      {
        name: "Elige filas, semilla y formato",
        text: "Indica el número de filas, escribe una semilla para obtener resultados reproducibles y elige JSON, CSV o SQL (con nombre de tabla).",
      },
      { name: "Copia los datos", text: "La salida se actualiza mientras editas. Cópiala con un clic y pégala en tu fixture, archivo de seed o mock de API." },
    ],
    faq: [
      {
        question: "¿Qué formatos de salida soporta el generador de datos mock?",
        answer:
          "JSON (un arreglo de objetos con formato legible), CSV con fila de encabezados y comillas al estilo RFC, y una sola sentencia SQL INSERT INTO de varias filas para la tabla que elijas.",
      },
      {
        question: "¿Cuántas filas puedo generar?",
        answer:
          "Hasta 10,000 filas por conjunto de datos. Los valores mayores se limitan a 10,000 para que la página siga respondiendo rápido.",
      },
      {
        question: "¿Por qué obtengo los mismos datos cada vez?",
        answer:
          "Porque la salida usa una semilla. La misma semilla, los mismos campos y el mismo número de filas siempre dan las mismas filas, lo que mantiene estables tus fixtures. Cambia la semilla para obtener otros valores.",
      },
      {
        question: "¿Sirve como alternativa a Mockaroo?",
        answer:
          "Para datos falsos rápidos, sí: defines columnas con tipo y exportas JSON, CSV o SQL sin cuenta, y nada sale de tu navegador. No cubre funciones avanzadas de Mockaroo como fórmulas, patrones regex o tablas relacionadas.",
      },
    ],
  },
};
