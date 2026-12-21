import type { BilingualSeoContent } from "@/tools/seo";

export type { BilingualSeoContent };

export const jsonFormatterSeoContent: BilingualSeoContent = {
  en: {
    intro:
      "Everything runs locally in your browser: paste JSON of any size and it is parsed, validated and formatted as you type. There are no accounts, no uploads and no server round-trips, so it is safe to use with API responses and payloads that contain sensitive data.",
    howTo: [
      {
        name: "Open the tool",
        text: "Go to JSON Formatter / Validator on browsertools.dev.",
      },
      {
        name: "Paste your JSON",
        text: "Paste your JSON into the input panel. It is validated and formatted as you type — invalid syntax is reported immediately with the parser error message.",
      },
      {
        name: "Inspect and copy the result",
        text: "Explore the output in the interactive tree, collapse branches to focus, then copy the clean result with the copy button or by selecting it and pressing ⌘C / Ctrl+C.",
      },
    ],
    faq: [
      {
        question: "What is the JSON Formatter used for?",
        answer:
          "It validates JSON syntax, formats it with consistent indentation, and lets you inspect the structure in an interactive collapsible tree. It is ideal for debugging API responses, reviewing configuration files and preparing readable payloads for documentation or code review.",
      },
      {
        question: "Is this tool free and private?",
        answer:
          "Yes. The formatter runs entirely in your browser, so your JSON never leaves your machine. There is no account, no sign-up and no data sent to any server.",
      },
      {
        question: "What JSON errors can it detect?",
        answer:
          "It reports the parser error message for malformed JSON: missing or extra commas, unclosed brackets and braces, unquoted or invalid keys, bad escape sequences, trailing commas and other syntax problems, pointing at where the parse failed.",
      },
    ],
  },
  es: {
    intro:
      "Todo corre localmente en tu navegador: pegás JSON de cualquier tamaño y se parsea, valida y formatea mientras escribís. No hay cuentas, ni subidas, ni viajes al servidor, así que es seguro usarlo con respuestas de APIs y payloads que contienen datos sensibles.",
    howTo: [
      {
        name: "Abrí la tool",
        text: "Entrá a JSON Formatter / Validator en browsertools.dev.",
      },
      {
        name: "Pegá tu JSON",
        text: "Pegá tu JSON en el panel de entrada. Se valida y formatea mientras escribís — la sintaxis inválida se reporta al instante con el mensaje del parser.",
      },
      {
        name: "Inspeccioná y copiá el resultado",
        text: "Explorá el output en el árbol interactivo, colapsá ramas para enfocarte, y copiá el resultado limpio con el botón de copiar o seleccionando y presionando ⌘C / Ctrl+C.",
      },
    ],
    faq: [
      {
        question: "¿Para qué sirve el JSON Formatter?",
        answer:
          "Valida la sintaxis de JSON, lo formatea con indentación consistente y te permite inspeccionar la estructura en un árbol interactivo colapsable. Es ideal para depurar respuestas de APIs, revisar archivos de configuración y preparar payloads legibles para documentación o code review.",
      },
      {
        question: "¿Es gratis y privado?",
        answer:
          "Sí. El formatter corre completamente en tu navegador, así que tu JSON nunca sale de tu máquina. No hay cuenta, ni registro, ni datos enviados a ningún servidor.",
      },
      {
        question: "¿Qué errores de JSON puede detectar?",
        answer:
          "Reporta el mensaje del parser para JSON malformado: comas faltantes o extra, llaves y corchetes sin cerrar, claves sin comillas o inválidas, secuencias de escape incorrectas, comas finales y otros problemas de sintaxis, indicando dónde falló el parseo.",
      },
    ],
  },
};
