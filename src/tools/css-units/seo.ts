import type { BilingualSeoContent } from "@/tools/seo";

const INPUT_24PX = "24px  (root 16px, parent 16px)";
const OUTPUT_24PX = `rem  1.5rem
em   1.5em
%    150%
pt   18pt
pc   1.5pc
in   0.25in
cm   0.635cm
mm   6.35mm`;

const INPUT_ROOT10 = "24px  (root 10px, parent 20px)";
const OUTPUT_ROOT10 = `rem  2.4rem
em   1.2em
%    120%`;

export const cssUnitsSeoContent: BilingualSeoContent = {
  en: {
    intro:
      "Enter one value and see it in every unit at once: px, rem, em, pt, pc, in, cm, mm and %. Set the root font size for rem and the parent size for em and %, then copy any result with its unit. The CSS unit converter runs in your browser, with nothing to install or upload.",
    sections: [
      {
        heading: "CSS font size units: px, rem, em and %",
        paragraphs: [
          "px is the reference unit. rem is relative to the root font size (the font-size of the html element, 16px in browsers by default), so 1.5rem is 24px. em and % are relative to the parent: for font-size, 1.5em and 150% both mean one and a half times the parent's font size, which is why the tool has a separate parent size field.",
          "Use rem for font sizes and spacing that should scale when the user changes the browser's default text size; use em when a component should scale with its own text, such as padding on a button. If your project sets the root to 10px (the 62.5% trick), change the root field and every rem value updates.",
        ],
        example: [
          { label: "Input", code: INPUT_24PX },
          { label: "Converted", code: OUTPUT_24PX },
          { label: "Same value, custom sizes", code: `${INPUT_ROOT10}\n${OUTPUT_ROOT10}` },
        ],
      },
      {
        heading: "Absolute units: pt, pc, in, cm and mm",
        paragraphs: [
          "CSS defines absolute units from a fixed ratio: 1in = 96px = 72pt = 6pc = 2.54cm = 25.4mm. So 12pt is exactly 16px and 1cm is about 37.8px. These ratios do not change with the root or parent size.",
          "On screens a CSS inch is not a physical inch, because 96px is mapped to the device's pixel density. Absolute units are most useful in print stylesheets and when matching a design spec written in points. Viewport and font-metric units such as vw, vh, ch and ex depend on the viewport or the font, so this converter does not include them.",
        ],
      },
    ],
    howTo: [
      { name: "Enter a value", text: "Type a number and pick its unit: px, rem, em, pt, pc, in, cm, mm or %." },
      {
        name: "Set the font sizes",
        text: "Adjust the root font size (used by rem) and the parent size (used by em and %); both default to 16px.",
      },
      { name: "Copy a result", text: "Every unit is shown at once; copy any value, unit included, with its copy button." },
    ],
    faq: [
      {
        question: "How do I convert px to rem?",
        answer:
          "Divide the pixel value by the root font size. With the default 16px root, 24px / 16 = 1.5rem and 12px = 0.75rem. If your root is different, enter it in the root field and the tool does the math.",
      },
      {
        question: "What is the difference between rem and em?",
        answer:
          "rem always uses the root (html) font size, so it is the same everywhere on the page. em uses the font size of the parent element, so nested em values compound. Use the parent size field to convert em for a specific context.",
      },
      {
        question: "Does it convert vw, vh, ch or ex?",
        answer:
          "No. Those units depend on the viewport size or on the font's metrics, which a standalone converter cannot know. The tool covers px, rem, em, %, pt, pc, in, cm and mm.",
      },
      {
        question: "Is anything sent to a server?",
        answer:
          "No. All conversions are calculated in your browser with JavaScript. No data leaves your device and you do not need an account.",
      },
    ],
  },
  es: {
    intro:
      "Escribe un valor y velo en todas las unidades a la vez: px, rem, em, pt, pc, in, cm, mm y %. Ajusta el tamaño de fuente raíz para rem y el tamaño del padre para em y %, y copia cualquier resultado con su unidad. El conversor de unidades CSS corre en tu navegador, sin instalar ni subir nada.",
    sections: [
      {
        heading: "Unidades CSS para tamaño de fuente: px, rem, em y %",
        paragraphs: [
          "px es la unidad de referencia. rem es relativa al tamaño de fuente raíz (el font-size del elemento html, 16px por defecto en los navegadores), así que 1.5rem son 24px. em y % son relativas al padre: en font-size, 1.5em y 150% significan una vez y media el tamaño de fuente del padre, por eso la herramienta tiene un campo aparte para el tamaño del padre.",
          "Usa rem para tamaños de fuente y espaciados que deben escalar cuando el usuario cambia el tamaño de texto del navegador; usa em cuando un componente debe escalar con su propio texto, como el padding de un botón. Si tu proyecto pone la raíz en 10px (el truco del 62.5%), cambia el campo raíz y todos los valores rem se actualizan.",
        ],
        example: [
          { label: "Entrada", code: INPUT_24PX },
          { label: "Conversión", code: OUTPUT_24PX },
          { label: "Mismo valor, tamaños personalizados", code: `${INPUT_ROOT10}\n${OUTPUT_ROOT10}` },
        ],
      },
      {
        heading: "Unidades absolutas: pt, pc, in, cm y mm",
        paragraphs: [
          "CSS define las unidades absolutas con una proporción fija: 1in = 96px = 72pt = 6pc = 2.54cm = 25.4mm. Así, 12pt son exactamente 16px y 1cm son unos 37.8px. Estas proporciones no cambian con el tamaño raíz ni con el del padre.",
          "En pantalla, una pulgada CSS no es una pulgada física, porque los 96px se ajustan a la densidad de píxeles del dispositivo. Las unidades absolutas sirven sobre todo en hojas de estilo para impresión y para igualar un diseño especificado en puntos. Las unidades de viewport y de métricas de fuente, como vw, vh, ch y ex, dependen de la ventana o de la fuente, así que este conversor no las incluye.",
        ],
      },
    ],
    howTo: [
      { name: "Escribe un valor", text: "Escribe un número y elige su unidad: px, rem, em, pt, pc, in, cm, mm o %." },
      {
        name: "Ajusta los tamaños de fuente",
        text: "Ajusta el tamaño de fuente raíz (para rem) y el tamaño del padre (para em y %); ambos valen 16px por defecto.",
      },
      { name: "Copia un resultado", text: "Todas las unidades se muestran a la vez; copia cualquier valor, con su unidad, con su botón de copiar." },
    ],
    faq: [
      {
        question: "¿Cómo convierto px a rem?",
        answer:
          "Divide el valor en píxeles entre el tamaño de fuente raíz. Con la raíz por defecto de 16px, 24px / 16 = 1.5rem y 12px = 0.75rem. Si tu raíz es otra, escríbela en el campo raíz y la herramienta hace la cuenta.",
      },
      {
        question: "¿Qué diferencia hay entre rem y em?",
        answer:
          "rem siempre usa el tamaño de fuente raíz (html), así que vale lo mismo en toda la página. em usa el tamaño de fuente del elemento padre, así que los valores em anidados se multiplican. Usa el campo del tamaño del padre para convertir em en un contexto concreto.",
      },
      {
        question: "¿Convierte vw, vh, ch o ex?",
        answer:
          "No. Esas unidades dependen del tamaño de la ventana o de las métricas de la fuente, que un conversor independiente no puede conocer. La herramienta cubre px, rem, em, %, pt, pc, in, cm y mm.",
      },
      {
        question: "¿Se envía algo a un servidor?",
        answer:
          "No. Todas las conversiones se calculan en tu navegador con JavaScript. Ningún dato sale de tu dispositivo y no necesitas cuenta.",
      },
    ],
  },
};
