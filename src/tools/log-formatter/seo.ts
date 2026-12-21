import type { BilingualSeoContent } from "@/tools/seo";

const PINO_INPUT = `{"level":30,"time":"2026-04-22T18:12:02.012Z","msg":"request completed","req":{"method":"GET","url":"/api/users"},"res":{"statusCode":200},"pid":9231,"hostname":"api-1"}`;

const PINO_OUTPUT = `[2026-04-22T18:12:02.012Z] INFO request completed
{
  "level": 30,
  "time": "2026-04-22T18:12:02.012Z",
  "msg": "request completed",
  "req": {
    "method": "GET",
    "url": "/api/users"
  },
  "res": {
    "statusCode": 200
  }
}`;

const MIXED_INPUT = `[2026-04-22 12:12:01] production.ERROR: Payment failed {"order_id":443,"gateway":"stripe","pid":9231}
info: worker heartbeat {"queue":"emails","processed":245}`;

const MIXED_OUTPUT = `[2026-04-22 12:12:01] ERROR Payment failed {"order_id":443,"gateway":"stripe","pid":9231}
{
  "order_id": 443,
  "gateway": "stripe"
}

INFO worker heartbeat {"queue":"emails","processed":245}
{
  "queue": "emails",
  "processed": 245
}`;

export const logFormatterSeoContent: BilingualSeoContent = {
  en: {
    intro:
      "Paste raw application logs and this log formatter turns each line into a readable entry: timestamp, level, message and the JSON payload pretty-printed underneath. It all runs in your browser, so production logs with user IDs, tokens or internal hostnames are never uploaded.",
    sections: [
      {
        heading: "A log beautifier for JSON lines, Pino, Laravel and Winston",
        paragraphs: [
          "Each line is detected on its own. A full JSON object per line (JSON lines, as written by Pino) is parsed directly: the timestamp is read from time, timestamp, @timestamp or ts, the message from msg, message or event, and numeric Pino levels are mapped (30 is INFO, 40 WARN, 50 and above ERROR).",
          "Laravel lines such as [date] production.ERROR: message {...} and Winston-style lines such as info: message {...} are recognized too, and the JSON at the end of the line is extracted and pretty-printed. Any other line that contains a JSON object gets the same treatment, and other lines with a broken JSON fragment are flagged as malformed instead of failing silently.",
        ],
        example: [
          { label: "Pino line", code: PINO_INPUT },
          { label: "Formatted (clean mode)", code: PINO_OUTPUT },
        ],
      },
      {
        heading: "Filter and clean noisy logs",
        paragraphs: [
          "Two filters narrow the logs formatter output: one matches key paths inside the JSON (for example req.method or order_id) and one matches values (for example stripe or 443). Both also search the raw line, and a counter shows how many entries matched. The inspector below the output shows every entry as a collapsible tree with color-coded levels.",
          "Clean mode removes repetitive metadata keys (pid, hostname, service, env, context and app) from the JSON and strips a duplicated timestamp from the message. Plain key=value lines (logfmt) are kept as text: their timestamp is detected, but the pairs are not split into fields. Multi-line stack traces are treated as separate lines.",
        ],
        example: [
          { label: "Laravel + Winston input", code: MIXED_INPUT },
          { label: "Formatted (clean mode)", code: MIXED_OUTPUT },
        ],
      },
    ],
    howTo: [
      { name: "Paste your logs", text: "Paste lines from a log file, a terminal or a log viewer into the input panel." },
      {
        name: "Filter and clean",
        text: "Type a key or a value to filter entries, and turn on clean mode to hide pid, hostname and other repeated metadata.",
      },
      { name: "Copy or inspect", text: "Copy the pretty output, or expand entries in the inspector to browse nested JSON." },
    ],
    faq: [
      {
        question: "Which log formats does the log formatter detect?",
        answer:
          "JSON lines (including Pino and similar Node loggers), Laravel log lines, Winston-style level: message lines, and any line with an embedded JSON object. Other lines are shown as plain text with their timestamp highlighted when one is found.",
      },
      {
        question: "Does it support logfmt key=value logs?",
        answer:
          "Not as structured data. A key=value line is shown as plain text and its ISO timestamp is detected, but the pairs are not parsed into fields or filterable keys.",
      },
      {
        question: "What does clean mode remove?",
        answer:
          "The keys pid, hostname, service, env, context and app at any depth of the JSON, plus the timestamp when it is repeated inside the message. Your input is not modified.",
      },
      {
        question: "Are my logs uploaded anywhere?",
        answer:
          "No. Parsing, filtering and formatting all happen in your browser. Nothing is sent to a server, which makes it safe for production logs.",
      },
    ],
  },
  es: {
    intro:
      "Pega logs crudos de tu aplicación y este formateador de logs convierte cada línea en una entrada legible: timestamp, nivel, mensaje y el payload JSON con formato debajo. Todo corre en tu navegador, así que los logs de producción con IDs de usuario, tokens o hostnames internos nunca se suben.",
    sections: [
      {
        heading: "Un embellecedor de logs para JSON lines, Pino, Laravel y Winston",
        paragraphs: [
          "Cada línea se detecta por separado. Un objeto JSON completo por línea (JSON lines, como los que escribe Pino) se parsea directamente: el timestamp se toma de time, timestamp, @timestamp o ts, el mensaje de msg, message o event, y los niveles numéricos de Pino se traducen (30 es INFO, 40 WARN, 50 o más ERROR).",
          "También reconoce líneas de Laravel como [fecha] production.ERROR: mensaje {...} y líneas estilo Winston como info: mensaje {...}, y extrae y formatea el JSON al final de la línea. Cualquier otra línea que contenga un objeto JSON recibe el mismo trato, y las demás líneas con un fragmento JSON roto se marcan como mal formadas en lugar de fallar en silencio.",
        ],
        example: [
          { label: "Línea de Pino", code: PINO_INPUT },
          { label: "Formateado (modo clean)", code: PINO_OUTPUT },
        ],
      },
      {
        heading: "Filtra y limpia logs ruidosos",
        paragraphs: [
          "Dos filtros reducen la salida del formateador: uno busca rutas de llaves dentro del JSON (por ejemplo req.method u order_id) y otro busca valores (por ejemplo stripe o 443). Ambos buscan también en la línea original, y un contador muestra cuántas entradas coinciden. El inspector debajo de la salida muestra cada entrada como un árbol colapsable con niveles por color.",
          "El modo clean quita llaves de metadata repetitiva (pid, hostname, service, env, context y app) del JSON y elimina el timestamp duplicado del mensaje. Las líneas key=value simples (logfmt) se conservan como texto: se detecta su timestamp, pero los pares no se separan en campos. Los stack traces de varias líneas se tratan como líneas separadas.",
        ],
        example: [
          { label: "Entrada Laravel + Winston", code: MIXED_INPUT },
          { label: "Formateado (modo clean)", code: MIXED_OUTPUT },
        ],
      },
    ],
    howTo: [
      { name: "Pega tus logs", text: "Pega líneas de un archivo de log, de la terminal o de un visor de logs en el panel de entrada." },
      {
        name: "Filtra y limpia",
        text: "Escribe una llave o un valor para filtrar entradas, y activa el modo clean para ocultar pid, hostname y otra metadata repetida.",
      },
      { name: "Copia o inspecciona", text: "Copia la salida formateada, o expande entradas en el inspector para recorrer el JSON anidado." },
    ],
    faq: [
      {
        question: "¿Qué formatos de log detecta el formateador?",
        answer:
          "JSON lines (incluidos Pino y loggers de Node similares), líneas de log de Laravel, líneas estilo Winston nivel: mensaje y cualquier línea con un objeto JSON embebido. Las demás líneas se muestran como texto, con su timestamp resaltado cuando se encuentra uno.",
      },
      {
        question: "¿Soporta logs logfmt con key=value?",
        answer:
          "No como datos estructurados. Una línea key=value se muestra como texto y se detecta su timestamp ISO, pero los pares no se convierten en campos ni en llaves filtrables.",
      },
      {
        question: "¿Qué quita el modo clean?",
        answer:
          "Las llaves pid, hostname, service, env, context y app en cualquier nivel del JSON, más el timestamp cuando se repite dentro del mensaje. Tu entrada no se modifica.",
      },
      {
        question: "¿Se suben mis logs a algún lado?",
        answer:
          "No. El parseo, los filtros y el formato ocurren en tu navegador. No se envía nada a un servidor, así que es seguro para logs de producción.",
      },
    ],
  },
};
