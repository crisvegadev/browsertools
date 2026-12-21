import type { BilingualSeoContent } from "@/tools/seo";

const SAMPLE_IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";

const SAMPLE_IPHONE_RESULT = `Browser           Safari 17.5
Operating System  iOS 17.5
Device            mobile · Apple · iPhone
Engine            WebKit 605.1.15`;

const SAMPLE_EDGE =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0";

const SAMPLE_EDGE_RESULT = `Browser           Edge 131.0.0.0
Operating System  Windows 10.0
Device            desktop
Engine            Blink 537.36`;

export const userAgentSeoContent: BilingualSeoContent = {
  en: {
    intro:
      "Open this user agent checker and it reads your own browser's User-Agent right away, then breaks it into browser, operating system, device and rendering engine. Paste any other string to test it the same way. Parsing happens in your browser, so the user agents you copy from logs or bug reports are never uploaded.",
    sections: [
      {
        heading: "User agent lookup: what each field means",
        paragraphs: [
          "Almost every User-Agent starts with \"Mozilla/5.0\" for historical reasons, so the useful parts are further in. The parser looks for browser tokens such as Edg/, OPR/, Firefox/, Chrome/, CriOS/, FxiOS/ and Version/…Safari, operating system tokens such as Windows NT, Mac OS X, Android, iPhone OS and CrOS, and engine tokens such as AppleWebKit and Gecko.",
          "Order matters: Edge and Opera also contain \"Chrome/\", so they are checked first, and any string with Chrome/ is reported as the Blink engine. iPhone and iPad are detected as Apple mobile and tablet devices; Android is mobile when the string contains \"Mobile\" and tablet otherwise. Everything else falls back to desktop.",
        ],
        example: [
          { label: "iPhone User-Agent", code: SAMPLE_IPHONE },
          { label: "Parsed", code: SAMPLE_IPHONE_RESULT },
          { label: "Edge on Windows User-Agent", code: SAMPLE_EDGE },
          { label: "Parsed", code: SAMPLE_EDGE_RESULT },
        ],
      },
      {
        heading: "Limits of a user agent parser",
        paragraphs: [
          "Browsers now send reduced User-Agents. Windows 11 still reports \"Windows NT 10.0\", so the tool shows Windows 10.0 for both, and modern Chrome on Android sends a placeholder model (\"Android 10; K\"), so no phone model is shown. Treat the result as a hint, not proof: any client can send any string.",
          "This is a lightweight detector built on regular expressions, not a full device database. Bots and command-line clients such as Googlebot or curl come out as Unknown. For feature checks in your app, prefer feature detection over user agent sniffing.",
        ],
      },
    ],
    howTo: [
      {
        name: "Check your own user agent",
        text: "Open the tool: the User-Agent of the browser you are using is filled in and parsed automatically.",
      },
      {
        name: "Paste another string",
        text: "Replace the text with a User-Agent from a server log, an analytics export or a bug report.",
      },
      {
        name: "Read the result",
        text: "The table updates as you type with the browser and version, operating system, device type and engine.",
      },
    ],
    faq: [
      {
        question: "How do I check my user agent?",
        answer:
          "Just open this page. The tool reads navigator.userAgent from your browser, shows the full string in the input box and parses it below, with no button to press.",
      },
      {
        question: "Can I use it as a user agent tester for other browsers?",
        answer:
          "Yes. Paste any User-Agent string and it is parsed instantly. That is handy for reproducing a bug report or checking what a log entry came from, without installing that browser.",
      },
      {
        question: "Why does Windows 11 show as Windows 10.0?",
        answer:
          "Windows 11 browsers still send \"Windows NT 10.0\" in the User-Agent, so the string alone cannot tell the two apart. Browsers expose the real version only through User-Agent Client Hints.",
      },
      {
        question: "Does it detect bots and crawlers?",
        answer:
          "No. It recognizes Edge, Opera, Firefox, Chrome, Safari and Internet Explorer. Crawler strings such as Googlebot are reported as Unknown browser and operating system.",
      },
    ],
  },
  es: {
    intro:
      "Abre este verificador de user agent y lee al instante el User-Agent de tu propio navegador, y lo separa en navegador, sistema operativo, dispositivo y motor de renderizado. Pega cualquier otra cadena para probarla igual. Todo se analiza en tu navegador, así que los user agents que copias de logs o reportes de bugs nunca se suben.",
    sections: [
      {
        heading: "Consulta de user agent: qué significa cada campo",
        paragraphs: [
          "Casi todos los User-Agent empiezan con \"Mozilla/5.0\" por razones históricas, así que lo útil está más adelante. El analizador busca tokens de navegador como Edg/, OPR/, Firefox/, Chrome/, CriOS/, FxiOS/ y Version/…Safari, tokens de sistema operativo como Windows NT, Mac OS X, Android, iPhone OS y CrOS, y tokens de motor como AppleWebKit y Gecko.",
          "El orden importa: Edge y Opera también contienen \"Chrome/\", así que se revisan primero, y cualquier cadena con Chrome/ se reporta con motor Blink. iPhone y iPad se detectan como dispositivos Apple móvil y tableta; Android es móvil si la cadena contiene \"Mobile\" y tableta si no. Todo lo demás queda como escritorio (desktop).",
        ],
        example: [
          { label: "User-Agent de iPhone", code: SAMPLE_IPHONE },
          { label: "Resultado", code: SAMPLE_IPHONE_RESULT },
          { label: "User-Agent de Edge en Windows", code: SAMPLE_EDGE },
          { label: "Resultado", code: SAMPLE_EDGE_RESULT },
        ],
      },
      {
        heading: "Límites de un analizador de user agent",
        paragraphs: [
          "Los navegadores ahora envían User-Agents reducidos. Windows 11 sigue reportando \"Windows NT 10.0\", así que la herramienta muestra Windows 10.0 en ambos casos, y Chrome moderno en Android envía un modelo genérico (\"Android 10; K\"), así que no aparece el modelo del teléfono. Toma el resultado como una pista, no como prueba: cualquier cliente puede enviar cualquier cadena.",
          "Es un detector ligero basado en expresiones regulares, no una base de datos completa de dispositivos. Los bots y clientes de línea de comandos como Googlebot o curl aparecen como Unknown. Para decidir funciones en tu app, usa detección de características en lugar de leer el user agent.",
        ],
      },
    ],
    howTo: [
      {
        name: "Revisa tu propio user agent",
        text: "Abre la herramienta: el User-Agent del navegador que usas se carga y se analiza automáticamente.",
      },
      {
        name: "Pega otra cadena",
        text: "Reemplaza el texto con un User-Agent de un log del servidor, una exportación de analítica o un reporte de bug.",
      },
      {
        name: "Lee el resultado",
        text: "La tabla se actualiza mientras escribes con el navegador y su versión, el sistema operativo, el tipo de dispositivo y el motor.",
      },
    ],
    faq: [
      {
        question: "¿Cómo reviso mi user agent?",
        answer:
          "Solo abre esta página. La herramienta lee navigator.userAgent de tu navegador, muestra la cadena completa en el cuadro de entrada y la analiza abajo, sin presionar ningún botón.",
      },
      {
        question: "¿Puedo usarlo para probar user agents de otros navegadores?",
        answer:
          "Sí. Pega cualquier cadena User-Agent y se analiza al instante. Es útil para reproducir un reporte de bug o saber de dónde viene una línea de log sin instalar ese navegador.",
      },
      {
        question: "¿Por qué Windows 11 aparece como Windows 10.0?",
        answer:
          "Los navegadores en Windows 11 siguen enviando \"Windows NT 10.0\" en el User-Agent, así que la cadena sola no permite distinguirlos. Los navegadores exponen la versión real solo mediante User-Agent Client Hints.",
      },
      {
        question: "¿Detecta bots y crawlers?",
        answer:
          "No. Reconoce Edge, Opera, Firefox, Chrome, Safari e Internet Explorer. Las cadenas de crawlers como Googlebot aparecen con navegador y sistema operativo Unknown.",
      },
    ],
  },
};
