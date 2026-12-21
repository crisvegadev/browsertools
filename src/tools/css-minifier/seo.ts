import type { BilingualSeoContent } from "@/tools/seo";

const SAMPLE_INPUT = `/* Primary button */
.button {
  color: #ffffff;
  background: #0b6e66;
  padding: 8px 16px;
}

.button:hover > .icon {
  opacity: 0.8;
}`;

const SAMPLE_OUTPUT =
  ".button{color:#ffffff;background:#0b6e66;padding:8px 16px;}.button:hover>.icon{opacity:0.8;}";

export const cssMinifierSeoContent: BilingualSeoContent = {
  en: {
    intro:
      "Paste your stylesheet and get minified CSS instantly, with the size before and after and the percentage saved. The CSS is minified locally in your browser: nothing is uploaded, so it is safe for private projects and unreleased designs.",
    sections: [
      {
        heading: "What does minifying CSS do?",
        paragraphs: [
          "CSS minification removes everything the browser does not need to apply your styles: comments, line breaks, indentation and the spaces around braces, colons, semicolons, commas and combinators (>, +, ~). The rules stay exactly the same, so the page looks identical while the file gets smaller.",
          "Smaller CSS downloads and parses faster. Because CSS is render-blocking, every kilobyte you remove helps the first paint and your Core Web Vitals, especially on mobile connections.",
        ],
        example: [
          { label: "Input", code: SAMPLE_INPUT },
          { label: "Minified output", code: SAMPLE_OUTPUT },
        ],
      },
      {
        heading: "Safe by design",
        paragraphs: [
          "This CSS minifier only removes whitespace and comments. It never rewrites values, merges selectors or reorders rules, so it cannot change how your page renders. Quoted strings are left byte for byte: content: \"a  b\", data: URLs inside url(\"…\") and comment-like text inside a string pass through untouched.",
          "If you need deeper optimizations (shortening colors, merging duplicate rules, removing unused selectors), run a build tool such as cssnano or Lightning CSS in your pipeline. Use this tool for quick one-off minification, to check how much a file shrinks, or to paste compact CSS into an email template, a CMS or an inline <style> tag.",
        ],
      },
    ],
    howTo: [
      { name: "Paste your CSS", text: "Paste a stylesheet or a single rule into the input panel." },
      {
        name: "Read the result",
        text: "The minified CSS appears instantly, together with the original size, the minified size and the percentage saved.",
      },
      { name: "Copy it", text: "Copy the minified CSS with the copy button and paste it into your project." },
    ],
    faq: [
      {
        question: "Is it safe to minify CSS?",
        answer:
          "Yes. Minification only removes characters the browser ignores, such as comments and extra whitespace. This tool does not rewrite values or selectors, so the minified stylesheet renders exactly like the original.",
      },
      {
        question: "How much smaller does CSS get after minification?",
        answer:
          "It depends on how the file is formatted. Hand-written, well-commented CSS usually shrinks by 15 to 40 percent before gzip. The tool shows the exact sizes and the percentage saved for your input.",
      },
      {
        question: "Does it remove unused CSS or shorten colors?",
        answer:
          "No. It keeps every rule and value as written, which is what makes it safe. Removing unused selectors needs your HTML, and value rewrites belong in a build tool such as cssnano or Lightning CSS.",
      },
      {
        question: "Is my CSS uploaded anywhere?",
        answer:
          "No. The CSS minifier runs entirely in your browser. Your stylesheet never leaves your device and there is no account or sign-up.",
      },
    ],
  },
  es: {
    intro:
      "Pega tu hoja de estilos y obtén CSS minificado al instante, con el tamaño antes y después y el porcentaje ahorrado. Todo se procesa en tu navegador: no se sube nada, así que puedes usarlo con proyectos privados y diseños sin publicar.",
    sections: [
      {
        heading: "¿Qué hace minificar CSS?",
        paragraphs: [
          "Minificar CSS elimina todo lo que el navegador no necesita para aplicar tus estilos: comentarios, saltos de línea, sangrías y los espacios alrededor de llaves, dos puntos, punto y coma, comas y combinadores (>, +, ~). Las reglas no cambian, así que la página se ve igual y el archivo pesa menos.",
          "Un CSS más ligero se descarga y se interpreta más rápido. Como el CSS bloquea el renderizado, cada kilobyte que quitas ayuda al primer pintado y a tus Core Web Vitals, sobre todo en conexiones móviles.",
        ],
        example: [
          { label: "Entrada", code: SAMPLE_INPUT },
          { label: "Resultado minificado", code: SAMPLE_OUTPUT },
        ],
      },
      {
        heading: "Seguro por diseño",
        paragraphs: [
          "Este minificador CSS solo quita espacios y comentarios. Nunca reescribe valores, combina selectores ni reordena reglas, así que no puede cambiar cómo se ve tu página. Las cadenas entre comillas se conservan byte por byte: content: \"a  b\", las data: URLs dentro de url(\"…\") y el texto que parece comentario dentro de una cadena quedan intactos.",
          "Si necesitas optimizaciones más profundas (acortar colores, combinar reglas duplicadas, quitar selectores sin uso), usa una herramienta de build como cssnano o Lightning CSS. Este minificador es ideal para minificar algo rápido, ver cuánto se reduce un archivo o pegar CSS compacto en una plantilla de correo, un CMS o una etiqueta <style>.",
        ],
      },
    ],
    howTo: [
      { name: "Pega tu CSS", text: "Pega una hoja de estilos o una sola regla en el panel de entrada." },
      {
        name: "Revisa el resultado",
        text: "El CSS minificado aparece al instante, con el tamaño original, el tamaño minificado y el porcentaje ahorrado.",
      },
      { name: "Cópialo", text: "Copia el CSS minificado con el botón de copiar y pégalo en tu proyecto." },
    ],
    faq: [
      {
        question: "¿Es seguro minificar CSS?",
        answer:
          "Sí. Minificar solo elimina caracteres que el navegador ignora, como comentarios y espacios de más. Esta herramienta no reescribe valores ni selectores, así que el CSS minificado se ve exactamente igual que el original.",
      },
      {
        question: "¿Cuánto se reduce el CSS al minificarlo?",
        answer:
          "Depende de cómo esté formateado. Un CSS escrito a mano y con comentarios suele reducirse entre 15 y 40 por ciento antes de gzip. La herramienta te muestra los tamaños exactos y el porcentaje que ahorras.",
      },
      {
        question: "¿Quita CSS sin usar o acorta colores?",
        answer:
          "No. Conserva cada regla y cada valor tal como los escribiste, y por eso es seguro. Quitar selectores sin uso requiere tu HTML, y reescribir valores le toca a una herramienta de build como cssnano o Lightning CSS.",
      },
      {
        question: "¿Se sube mi CSS a algún servidor?",
        answer:
          "No. El minificador corre completamente en tu navegador. Tu hoja de estilos nunca sale de tu dispositivo y no necesitas cuenta ni registro.",
      },
    ],
  },
};
