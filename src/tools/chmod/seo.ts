import type { BilingualSeoContent } from "@/tools/seo";

const SAMPLE_OUTPUTS = `owner: r w x   group: r - x   others: r - x
octal     755
symbolic  rwxr-xr-x
command   chmod 755

owner: r w -   group: r - -   others: - - -
octal     640
symbolic  rw-r-----
command   chmod 640`;

const SAMPLE_PRESETS = `400  r--------   Read-only owner. Common for private .pem keys.
600  rw-------   Owner read/write only. Good for secrets files.
644  rw-r--r--   Owner write, everyone read. Typical file default.
755  rwxr-xr-x   Owner full, everyone read/exec. Common for binaries.
777  rwxrwxrwx   Read/write/exec everyone. Usually unsafe.`;

export const chmodSeoContent: BilingualSeoContent = {
  en: {
    intro:
      "Tick read, write and execute for owner, group and others, and this chmod calculator gives you the octal value, the symbolic string and a ready-to-copy chmod command. It runs entirely in your browser: no sign-up, nothing sent to a server.",
    sections: [
      {
        heading: "How chmod numbers work",
        paragraphs: [
          "Each permission has a value: read is 4, write is 2 and execute is 1. Add them up for each role and you get one digit per role, in the order owner, group, others. Read plus execute is 4 + 1 = 5, so rwxr-xr-x becomes 755.",
          "The symbolic form writes the same bits as letters, three per role, with a dash for each permission that is off. The calculator keeps both forms in sync as you click, so you can check that 640 really means rw-r----- before you run it on a server.",
        ],
        example: [{ label: "Checkboxes → result", code: SAMPLE_OUTPUTS }],
      },
      {
        heading: "chmod generator presets",
        paragraphs: [
          "Nine presets cover the values people type most often: 400, 444, 600, 644, 700, 750, 755, 775 and 777. Clicking one sets all nine checkboxes, and a short hint explains when it is used. Any other combination is labeled as custom permissions.",
          "The calculator handles the three standard digits only. It does not set the special bits (setuid, setgid and sticky, the leading digit in values such as 4755), and the generated command has no file name or -R flag, so add the path yourself: chmod 600 ~/.ssh/config.",
        ],
        example: [{ label: "Some presets", code: SAMPLE_PRESETS }],
      },
    ],
    howTo: [
      {
        name: "Pick the permissions",
        text: "Click read, write or exec for owner, group and others, or start from a preset such as 644 or 755.",
      },
      {
        name: "Check the result",
        text: "The octal value, the symbolic string and the chmod command update with every click.",
      },
      {
        name: "Copy the command",
        text: "Copy the chmod command, add the file or directory path and run it in your terminal.",
      },
    ],
    faq: [
      {
        question: "What does chmod 755 mean?",
        answer:
          "The owner can read, write and execute (7), while the group and everyone else can read and execute (5). It is the usual value for scripts, binaries and web directories.",
      },
      {
        question: "What is the difference between chmod 644 and 600?",
        answer:
          "Both let the owner read and write. 644 also lets the group and others read the file, while 600 blocks everyone except the owner, which is why it is used for secrets and SSH config files.",
      },
      {
        question: "Can I type 755 or rwxr-xr-x and convert it?",
        answer:
          "There is no text field. Click a preset to load common values, or toggle the checkboxes to build any of the 512 combinations, and the octal and symbolic forms are shown side by side.",
      },
      {
        question: "Does the chmod calculator support setuid, setgid or the sticky bit?",
        answer:
          "No. It covers the standard read, write and execute bits for owner, group and others, which is what three-digit values like 644 or 755 describe.",
      },
    ],
  },
  es: {
    intro:
      "Marca lectura, escritura y ejecución para dueño, grupo y otros, y esta calculadora chmod te da el valor octal, la cadena simbólica y un comando chmod listo para copiar. Corre completamente en tu navegador: sin registro y sin enviar nada a un servidor.",
    sections: [
      {
        heading: "Cómo funcionan los números de chmod",
        paragraphs: [
          "Cada permiso tiene un valor: lectura vale 4, escritura 2 y ejecución 1. Súmalos para cada rol y obtienes un dígito por rol, en el orden dueño, grupo, otros. Lectura más ejecución es 4 + 1 = 5, así que rwxr-xr-x se convierte en 755.",
          "La forma simbólica escribe los mismos bits como letras, tres por rol, con un guion por cada permiso desactivado. La calculadora mantiene ambas formas sincronizadas mientras haces clic, así puedes confirmar que 640 realmente significa rw-r----- antes de usarlo en un servidor.",
        ],
        example: [{ label: "Casillas → resultado", code: SAMPLE_OUTPUTS }],
      },
      {
        heading: "Presets del generador chmod",
        paragraphs: [
          "Nueve presets cubren los valores que más se escriben: 400, 444, 600, 644, 700, 750, 755, 775 y 777. Al hacer clic en uno se configuran las nueve casillas y una nota breve explica cuándo se usa (en inglés). Cualquier otra combinación se marca como permisos personalizados.",
          "La calculadora solo maneja los tres dígitos estándar. No configura los bits especiales (setuid, setgid y sticky, el primer dígito en valores como 4755), y el comando generado no incluye nombre de archivo ni la opción -R, así que agrega la ruta tú: chmod 600 ~/.ssh/config.",
        ],
        example: [{ label: "Algunos presets", code: SAMPLE_PRESETS }],
      },
    ],
    howTo: [
      {
        name: "Elige los permisos",
        text: "Haz clic en read, write o exec para owner, group y others, o empieza con un preset como 644 o 755.",
      },
      {
        name: "Revisa el resultado",
        text: "El valor octal, la cadena simbólica y el comando chmod se actualizan con cada clic.",
      },
      {
        name: "Copia el comando",
        text: "Copia el comando chmod, agrega la ruta del archivo o directorio y ejecútalo en tu terminal.",
      },
    ],
    faq: [
      {
        question: "¿Qué significa chmod 755?",
        answer:
          "El dueño puede leer, escribir y ejecutar (7), mientras que el grupo y todos los demás pueden leer y ejecutar (5). Es el valor habitual para scripts, binarios y directorios web.",
      },
      {
        question: "¿Cuál es la diferencia entre chmod 644 y 600?",
        answer:
          "Ambos dejan al dueño leer y escribir. 644 además permite que el grupo y los demás lean el archivo, mientras que 600 bloquea a todos excepto al dueño, por eso se usa para secretos y archivos de configuración de SSH.",
      },
      {
        question: "¿Puedo escribir 755 o rwxr-xr-x y convertirlo?",
        answer:
          "No hay campo de texto. Haz clic en un preset para cargar valores comunes, o activa las casillas para armar cualquiera de las 512 combinaciones, y verás la forma octal y la simbólica lado a lado.",
      },
      {
        question: "¿La calculadora chmod soporta setuid, setgid o el sticky bit?",
        answer:
          "No. Cubre los bits estándar de lectura, escritura y ejecución para dueño, grupo y otros, que es lo que describen los valores de tres dígitos como 644 o 755.",
      },
    ],
  },
};
