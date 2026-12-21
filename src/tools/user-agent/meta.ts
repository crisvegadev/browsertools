import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "user-agent",
  id: "user-agent",
  category: "text",
  icon: "UA",
  name: {
    es: "Analizador de User Agent",
    en: "User Agent Parser",
  },
  shortName: {
    es: "UA",
    en: "UA",
  },
  description: {
    es: "Identifica navegador, sistema operativo y dispositivo desde un User-Agent.",
    en: "Identify browser, operating system and device from a User-Agent string.",
  },
  keywords: {
    es: ["user agent", "ua", "navegador", "browser", "os", "dispositivo", "verificar user agent", "analizador user agent", "consultar user agent", "detector de user agent", "user agent checker", "user agent parser"],
    en: ["user agent", "ua", "browser", "os", "device", "user agent checker", "user agent tester", "user agent lookup", "check user agent", "browser agent checker", "user agent parser", "user agent detector"],
  },
  longDescription: {
    es: "El User-Agent es la cadena que el navegador envía al servidor en cada petición HTTP para identificarse. Suele ser larga y ambigua (\"Mozilla/5.0…\" aparece en todos). Esta herramienta la descompone en navegador, versión, motor, sistema operativo y tipo de dispositivo, útil para reproducir bugs reportados por usuarios, analizar logs o adaptar el renderizado en SSR.",
    en: "The User-Agent is the string your browser sends to the server on every HTTP request to identify itself. It's long and ambiguous (\"Mozilla/5.0…\" appears in all of them). This tool breaks it down into browser, version, engine, operating system and device type — handy for reproducing user-reported bugs, analysing logs or adapting SSR rendering.",
  },
  seoTitle: {
    es: "Verificador de User Agent – Lee tu UA",
    en: "User Agent Checker – Parse Any UA String",
  },
  seoDescription: {
    es: "Verificador de user agent gratis: ve tu User-Agent separado en navegador, sistema, dispositivo y motor, o pega otra cadena. Todo en tu navegador.",
    en: "Free user agent checker: see your browser's User-Agent parsed into browser, OS, device and engine, or paste any string to test it. Runs in your browser.",
  },
  load: () => import("./UserAgentTool"),
};
