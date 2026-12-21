import type { BilingualSeoContent } from "@/tools/seo";

const SAMPLE_INPUT =
  "select u.id, u.name, count(o.id) as orders from users u left join orders o on o.user_id = u.id where u.active = true and u.created_at > '2024-01-01' group by u.id, u.name order by orders desc limit 10";

const SAMPLE_OUTPUT = `SELECT
  u.id,
  u.name,
  count(o.id) AS orders
FROM users u
LEFT JOIN orders o
ON o.user_id = u.id
WHERE u.active = true
  AND u.created_at > '2024-01-01'
GROUP BY u.id,
  u.name
ORDER BY orders desc
LIMIT 10`;

const LITERAL_INPUT = "SELECT id FROM t WHERE note = 'select, from where'";

const LITERAL_OUTPUT = `SELECT
  id
FROM t
WHERE note = 'select, from where'`;

export const sqlFormatterSeoContent: BilingualSeoContent = {
  en: {
    intro:
      "Paste a one-line SQL query and get it back with line breaks, indentation and uppercase keywords. The SQL query formatter runs entirely in your browser, so queries with table names, customer IDs or production filters never leave your machine.",
    sections: [
      {
        heading: "How the SQL query formatter lays out your query",
        paragraphs: [
          "Clauses such as FROM, WHERE, JOIN variants, ON, GROUP BY, ORDER BY, HAVING, LIMIT, OFFSET, UNION, VALUES, SET and RETURNING start a new line. The column list after SELECT is indented with one column per line, and AND / OR conditions move to their own indented line, which makes long WHERE clauses easy to scan in a code review.",
          "Recognized keywords are uppercased (select becomes SELECT, left join becomes LEFT JOIN), while table names, aliases and functions keep your casing. Indentation is adjustable from 2 to 8 spaces with the slider.",
        ],
        example: [
          { label: "Input", code: SAMPLE_INPUT },
          { label: "Formatted (2 spaces)", code: SAMPLE_OUTPUT },
        ],
      },
      {
        heading: "Safe with string literals, but not a validator",
        paragraphs: [
          "Text inside single or double quotes is never touched: keywords and commas inside a literal are not uppercased or split, and doubled quotes ('it''s') stay as written. That keeps your data exactly as it was while the code around it is reformatted.",
          "This is a lightweight, prettier-style SQL beautifier, not a parser. It does not validate syntax or report errors, so a typo like SELEC is not flagged, and it does not follow a specific dialect. Several statements separated by semicolons are not split onto separate blocks. To catch errors, run the query in your database or a linter after formatting.",
        ],
        example: [
          { label: "Input", code: LITERAL_INPUT },
          { label: "Formatted", code: LITERAL_OUTPUT },
        ],
      },
    ],
    howTo: [
      { name: "Paste your SQL", text: "Paste a query into the input box. The formatted version appears as you type." },
      { name: "Pick the indentation", text: "Move the slider to indent with 2, 4, 6 or 8 spaces." },
      { name: "Copy the result", text: "Click Copy and paste the formatted query into your editor, pull request or documentation." },
    ],
    faq: [
      {
        question: "Is this a SQL validator and formatter?",
        answer:
          "It formats, it does not validate. The tool reflows your query and uppercases keywords, but it never checks syntax, table names or columns. Run the formatted query in your database to find errors.",
      },
      {
        question: "Which SQL dialects does it support?",
        answer:
          "It works on the keywords common to PostgreSQL, MySQL, SQLite and SQL Server, such as SELECT, JOIN, GROUP BY and RETURNING. It has no dialect setting, so vendor-specific syntax is kept but not laid out specially.",
      },
      {
        question: "Can I format SQL from Python with this tool?",
        answer:
          "No, this is a browser tool, not a Python package. Paste the SQL string from your code here to read it; inside a Python project, a library such as sqlparse can format queries programmatically.",
      },
      {
        question: "Is my query sent to a server?",
        answer:
          "No. Formatting happens locally in your browser and nothing is uploaded, so it is safe to paste queries that reference private schemas or data.",
      },
    ],
  },
  es: {
    intro:
      "Pega una consulta SQL en una sola línea y recíbela con saltos de línea, sangría y palabras clave en mayúsculas. El formateador de consultas SQL corre completamente en tu navegador, así que las consultas con nombres de tablas, IDs de clientes o filtros de producción nunca salen de tu equipo.",
    sections: [
      {
        heading: "Cómo acomoda tu consulta el formateador SQL",
        paragraphs: [
          "Cláusulas como FROM, WHERE, las variantes de JOIN, ON, GROUP BY, ORDER BY, HAVING, LIMIT, OFFSET, UNION, VALUES, SET y RETURNING empiezan una línea nueva. La lista de columnas después de SELECT se indenta con una columna por línea, y las condiciones AND / OR pasan a su propia línea con sangría, lo que facilita leer un WHERE largo en un code review.",
          "Las palabras clave reconocidas se pasan a mayúsculas (select se vuelve SELECT, left join se vuelve LEFT JOIN), mientras que los nombres de tablas, alias y funciones conservan tu escritura. La sangría se ajusta de 2 a 8 espacios con el control deslizante.",
        ],
        example: [
          { label: "Entrada", code: SAMPLE_INPUT },
          { label: "Formateado (2 espacios)", code: SAMPLE_OUTPUT },
        ],
      },
      {
        heading: "Respeta las cadenas, pero no es un validador",
        paragraphs: [
          "El texto entre comillas simples o dobles nunca se modifica: las palabras clave y comas dentro de una cadena no se pasan a mayúsculas ni se separan, y las comillas dobladas ('it''s') quedan como las escribiste. Así tus datos se mantienen intactos mientras se reformatea el código que los rodea.",
          "Es un embellecedor SQL ligero, al estilo prettier, no un parser. No valida la sintaxis ni reporta errores, así que un error como SELEC no se marca, y no sigue un dialecto específico. Varias sentencias separadas por punto y coma no se dividen en bloques distintos. Para encontrar errores, ejecuta la consulta en tu base de datos o en un linter después de formatearla.",
        ],
        example: [
          { label: "Entrada", code: LITERAL_INPUT },
          { label: "Formateado", code: LITERAL_OUTPUT },
        ],
      },
    ],
    howTo: [
      { name: "Pega tu SQL", text: "Pega una consulta en el cuadro de entrada. La versión formateada aparece mientras escribes." },
      { name: "Elige la sangría", text: "Mueve el control deslizante para indentar con 2, 4, 6 u 8 espacios." },
      { name: "Copia el resultado", text: "Haz clic en Copiar y pega la consulta formateada en tu editor, pull request o documentación." },
    ],
    faq: [
      {
        question: "¿Es un validador y formateador SQL?",
        answer:
          "Formatea, pero no valida. La herramienta reacomoda tu consulta y pone las palabras clave en mayúsculas, pero nunca revisa la sintaxis, las tablas ni las columnas. Ejecuta la consulta formateada en tu base de datos para encontrar errores.",
      },
      {
        question: "¿Qué dialectos de SQL soporta?",
        answer:
          "Trabaja con las palabras clave comunes a PostgreSQL, MySQL, SQLite y SQL Server, como SELECT, JOIN, GROUP BY y RETURNING. No tiene opción de dialecto, así que la sintaxis propia de cada motor se conserva pero no recibe un formato especial.",
      },
      {
        question: "¿Puedo formatear SQL desde Python con esta herramienta?",
        answer:
          "No, es una herramienta del navegador, no un paquete de Python. Pega aquí el SQL de tu código para leerlo; dentro de un proyecto de Python, una librería como sqlparse puede formatear consultas desde código.",
      },
      {
        question: "¿Se envía mi consulta a un servidor?",
        answer:
          "No. El formateo ocurre en tu navegador y no se sube nada, así que puedes pegar consultas que mencionan esquemas o datos privados.",
      },
    ],
  },
};
