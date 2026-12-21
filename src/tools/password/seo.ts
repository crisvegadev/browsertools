import type { BilingualSeoContent } from "@/tools/seo";

const BALANCED_SETTINGS = "balanced · length 24 · A-Z a-z 0-9 symbols · safe chars only";
const BALANCED_OUTPUT = "C+WlS-^V37qg8#4#77fZduS9";

const LEGACY_SETTINGS = "legacy safe · length 16 · A-Z a-z 0-9 · exclude ambiguous";
const LEGACY_OUTPUT = "MGo4yWqdAfoweVLW";

const PHRASE_SETTINGS = "passphrase · 7 words · separator -";
const PHRASE_OUTPUT = "berm-bench-ample-and-abstract-bit-biretta";

export const passwordSeoContent: BilingualSeoContent = {
  en: {
    intro:
      "Generate a strong random password or a memorable passphrase, tune the length and character sets, and copy it in one click. Every password is created in your browser with the Web Crypto API and is never sent to a server or stored.",
    sections: [
      {
        heading: "A configurable password generator",
        paragraphs: [
          "Choose a preset or set each option yourself. Passwords can be 8 to 64 characters long and mix uppercase letters, lowercase letters, digits and symbols. \"Safe chars only\" drops characters that forms and config files often reject (spaces, quotes, brackets, backslash, pipe and backticks), and \"exclude ambiguous\" removes look-alikes such as I, l, 1, O and 0 so a password can be read aloud or typed from a screen.",
          "The presets cover common cases: balanced (24 characters with symbols), no ambiguous (20 characters), legacy safe (16 letters and digits for systems that refuse symbols) and passcode (12 digits). Passphrase mode picks 3 to 10 random words with a separator of your choice, optional capitalization and four optional digits, which is easier to remember and type. A strength label (weak, fair, strong, excellent) updates as you change the settings.",
        ],
        example: [
          { label: "Settings", code: BALANCED_SETTINGS },
          { label: "Output", code: BALANCED_OUTPUT },
          { label: "Settings", code: LEGACY_SETTINGS },
          { label: "Output", code: LEGACY_OUTPUT },
          { label: "Settings", code: PHRASE_SETTINGS },
          { label: "Output", code: PHRASE_OUTPUT },
        ],
      },
      {
        heading: "A crypto password generator, not Math.random",
        paragraphs: [
          "Each character and each word is chosen with crypto.getRandomValues, the browser's cryptographically secure random number generator. Indexes are drawn with rejection sampling, so every character in the pool is equally likely and there is no modulo bias toward the start of the alphabet.",
          "That makes it a good fit for secrets you paste into configuration: a Redis requirepass, a database user, a Java keystore or truststore password, or a value in a .env file. For those, keep \"safe chars only\" on so the password survives shell quoting and config parsers, and prefer a longer length, since nobody has to type it by hand.",
        ],
      },
    ],
    howTo: [
      { name: "Pick a mode", text: "Choose a character password or a word-based passphrase." },
      {
        name: "Configure it",
        text: "Select a preset or set the length, character sets, safe-chars and ambiguous-character options. The password regenerates on every change.",
      },
      { name: "Copy it", text: "Copy the password and save it in your password manager or config." },
    ],
    faq: [
      {
        question: "Is this password generator secure?",
        answer:
          "Yes. It uses crypto.getRandomValues with rejection sampling for uniform choices, and everything runs locally in your browser. Passwords are not sent anywhere or saved by the site.",
      },
      {
        question: "What makes a good Redis or keystore password?",
        answer:
          "Length and randomness. A 24 to 32 character password with safe characters only is easy to paste into redis.conf or a keytool prompt and avoids quoting problems with spaces, quotes or backslashes.",
      },
      {
        question: "Should I use a password or a passphrase?",
        answer:
          "Use a random password for secrets stored in a password manager or config file. Use a passphrase of 7 or more words when you need to remember or type it, such as a master password or disk encryption.",
      },
      {
        question: "Can I hash the password here too?",
        answer:
          "This tool only generates passwords. The site's hash generator computes SHA-256, SHA-384 and SHA-512, but those are not suitable for storing passwords; use bcrypt, scrypt or Argon2 in your application for that.",
      },
    ],
  },
  es: {
    intro:
      "Genera una contraseña aleatoria fuerte o una frase de contraseña fácil de recordar, ajusta la longitud y los tipos de caracteres, y cópiala con un clic. Cada contraseña se crea en tu navegador con la API Web Crypto y nunca se envía a un servidor ni se guarda.",
    sections: [
      {
        heading: "Un generador de contraseñas configurable",
        paragraphs: [
          "Elige un preset o configura cada opción tú mismo. Las contraseñas pueden tener de 8 a 64 caracteres y combinar mayúsculas, minúsculas, dígitos y símbolos. \"Safe chars only\" quita los caracteres que los formularios y archivos de configuración suelen rechazar (espacios, comillas, corchetes, barra invertida, barra vertical y backticks), y \"exclude ambiguous\" elimina los que se confunden, como I, l, 1, O y 0, para que puedas dictar la contraseña o copiarla de una pantalla.",
          "Los presets cubren los casos comunes: balanced (24 caracteres con símbolos), no ambiguous (20 caracteres), legacy safe (16 letras y dígitos para sistemas que no aceptan símbolos) y passcode (12 dígitos). El modo frase elige de 3 a 10 palabras al azar con el separador que prefieras, mayúscula opcional y cuatro dígitos opcionales, así es más fácil de recordar y escribir. Una etiqueta de fuerza (weak, fair, strong, excellent) se actualiza al cambiar las opciones.",
        ],
        example: [
          { label: "Opciones", code: BALANCED_SETTINGS },
          { label: "Resultado", code: BALANCED_OUTPUT },
          { label: "Opciones", code: LEGACY_SETTINGS },
          { label: "Resultado", code: LEGACY_OUTPUT },
          { label: "Opciones", code: PHRASE_SETTINGS },
          { label: "Resultado", code: PHRASE_OUTPUT },
        ],
      },
      {
        heading: "Un generador de contraseñas con crypto, no con Math.random",
        paragraphs: [
          "Cada carácter y cada palabra se eligen con crypto.getRandomValues, el generador de números aleatorios criptográficamente seguro del navegador. Los índices se obtienen con muestreo por rechazo, así que todos los caracteres tienen la misma probabilidad y no hay sesgo de módulo hacia el inicio del alfabeto.",
          "Por eso funciona bien para secretos que pegas en configuración: el requirepass de Redis, un usuario de base de datos, la contraseña de un keystore o truststore de Java, o un valor en un archivo .env. En esos casos deja activado \"safe chars only\" para que la contraseña sobreviva a las comillas de la shell y a los parsers de configuración, y usa una longitud mayor, porque nadie tiene que escribirla a mano.",
        ],
      },
    ],
    howTo: [
      { name: "Elige un modo", text: "Elige una contraseña de caracteres o una frase de contraseña con palabras." },
      {
        name: "Configúrala",
        text: "Selecciona un preset o ajusta la longitud, los tipos de caracteres y las opciones de caracteres seguros y ambiguos. La contraseña se regenera con cada cambio.",
      },
      { name: "Cópiala", text: "Copia la contraseña y guárdala en tu gestor de contraseñas o en tu configuración." },
    ],
    faq: [
      {
        question: "¿Es seguro este generador de contraseñas?",
        answer:
          "Sí. Usa crypto.getRandomValues con muestreo por rechazo para elegir de forma uniforme, y todo corre localmente en tu navegador. Las contraseñas no se envían a ningún lado ni se guardan en el sitio.",
      },
      {
        question: "¿Qué hace buena una contraseña para Redis o un keystore?",
        answer:
          "La longitud y la aleatoriedad. Una contraseña de 24 a 32 caracteres solo con caracteres seguros es fácil de pegar en redis.conf o en el prompt de keytool y evita problemas de comillas con espacios, comillas o barras invertidas.",
      },
      {
        question: "¿Uso una contraseña o una frase de contraseña?",
        answer:
          "Usa una contraseña aleatoria para secretos que guardas en un gestor de contraseñas o en un archivo de configuración. Usa una frase de 7 o más palabras cuando necesites recordarla o escribirla, como una contraseña maestra o el cifrado de disco.",
      },
      {
        question: "¿También puedo calcular el hash de la contraseña aquí?",
        answer:
          "Esta herramienta solo genera contraseñas. El generador de hash del sitio calcula SHA-256, SHA-384 y SHA-512, pero no sirven para guardar contraseñas; para eso usa bcrypt, scrypt o Argon2 en tu aplicación.",
      },
    ],
  },
};
