import type { BilingualSeoContent } from "@/tools/seo";

const SAMPLE_INPUT = "hello world";

const SAMPLE_OUTPUT = `SHA-256  b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9
SHA-384  fdbd8e75a67f29f701a4e040385e2e23986303ea10239211af907fcbb83578b3e417cb71ce646efd0819dd8c088de1bd
SHA-512  309ecc489c12d6eb4cc40f50c902f2b4d0ed77ee511a7c7a9bcd3ca86d4cd86f989dd35bc5ff499670da34255b45b0cfd830e81f605dcf7dc5542e93ae9cd76f`;

const NEWLINE_INPUT = "hello world\\n  (with a trailing newline)";

const NEWLINE_OUTPUT = "SHA-256  a948904f2f0f479b8f8197694b30184b0d2ed1c1cd2a1ec0fb85d299a192a447";

const NEWLINE_INPUT_ES = "hello world\\n  (con salto de línea al final)";

export const hashSeoContent: BilingualSeoContent = {
  en: {
    intro:
      "Type or paste text, or pick a file, and get its SHA-256, SHA-384 and SHA-512 hashes at the same time. This SHA-2 generator uses the Web Crypto API built into your browser, so your text and files are hashed on your device and never uploaded.",
    sections: [
      {
        heading: "SHA-2 online: SHA-256, SHA-384 and SHA-512",
        paragraphs: [
          "SHA-2 is a family of hash functions. Each one turns any input into a fixed-length fingerprint: 64 hex characters for SHA-256, 96 for SHA-384 and 128 for SHA-512. The same input always gives the same hash, and changing a single byte changes the whole result. Text is encoded as UTF-8 before hashing, and the output is lowercase hex, the same format sha256sum prints.",
          "Hashes are exact, so whitespace matters. A trailing newline, which many editors and echo add, produces a completely different SHA-256. If your hash does not match the one from the terminal, check for an extra line break or space first.",
        ],
        example: [
          { label: "Input", code: SAMPLE_INPUT },
          { label: "Hashes", code: SAMPLE_OUTPUT },
          { label: "Input", code: NEWLINE_INPUT },
          { label: "Hash", code: NEWLINE_OUTPUT },
        ],
      },
      {
        heading: "Can I use it as a hash password generator?",
        paragraphs: [
          "You can hash a password here to see what its SHA-256 looks like, but a plain SHA-2 hash is not a safe way to store passwords. SHA-2 is designed to be fast, so an attacker with a leaked database can test billions of guesses per second, and without a salt identical passwords share the same hash. Password storage needs a slow, salted algorithm such as bcrypt, scrypt or Argon2, which this tool does not provide.",
          "Hashes are also one-way: there is no \"hash to password\" conversion, only guessing. Use this tool for checksums, file integrity, cache keys and comparing payloads. If you need a new random password, use the password generator on browsertools.dev; to sign a message with a secret key, use the HMAC generator.",
        ],
      },
    ],
    howTo: [
      { name: "Add your input", text: "Type or paste text into the box, or click [select file] to hash a file from your device." },
      {
        name: "Read the hashes",
        text: "SHA-256, SHA-384 and SHA-512 are computed together and update as you type.",
      },
      { name: "Copy one", text: "Use the copy button next to the algorithm you need." },
    ],
    faq: [
      {
        question: "Which hash algorithms are supported?",
        answer:
          "SHA-256, SHA-384 and SHA-512, the SHA-2 algorithms available in the browser's Web Crypto API. MD5, SHA-1, SHA-3 and bcrypt are not supported.",
      },
      {
        question: "Why doesn't my hash match the terminal?",
        answer:
          "Usually because of a trailing newline. echo 'text' | sha256sum hashes the text plus a line break; use printf 'text' | sha256sum to hash the exact characters the tool sees.",
      },
      {
        question: "Is SHA-256 safe for storing passwords?",
        answer:
          "No. It is fast and unsalted, which makes leaked hashes easy to brute-force. Store passwords with bcrypt, scrypt or Argon2 using your language's standard library or a vetted package.",
      },
      {
        question: "Are my text and files uploaded?",
        answer:
          "No. Hashing runs in your browser with the Web Crypto API. Your input never leaves your device and there is no sign-up.",
      },
    ],
  },
  es: {
    intro:
      "Escribe o pega texto, o elige un archivo, y obtén sus hashes SHA-256, SHA-384 y SHA-512 al mismo tiempo. Este generador SHA-2 usa la API Web Crypto de tu navegador, así que tu texto y tus archivos se procesan en tu dispositivo y nunca se suben.",
    sections: [
      {
        heading: "SHA-2 online: SHA-256, SHA-384 y SHA-512",
        paragraphs: [
          "SHA-2 es una familia de funciones hash. Cada una convierte cualquier entrada en una huella de longitud fija: 64 caracteres hexadecimales para SHA-256, 96 para SHA-384 y 128 para SHA-512. La misma entrada siempre da el mismo hash, y cambiar un solo byte cambia todo el resultado. El texto se codifica en UTF-8 antes de calcular el hash, y la salida es hexadecimal en minúsculas, el mismo formato que imprime sha256sum.",
          "Los hashes son exactos, así que los espacios importan. Un salto de línea al final, que muchos editores y echo agregan, produce un SHA-256 completamente distinto. Si tu hash no coincide con el de la terminal, revisa primero si hay un salto de línea o un espacio de más.",
        ],
        example: [
          { label: "Entrada", code: SAMPLE_INPUT },
          { label: "Hashes", code: SAMPLE_OUTPUT },
          { label: "Entrada", code: NEWLINE_INPUT_ES },
          { label: "Hash", code: NEWLINE_OUTPUT },
        ],
      },
      {
        heading: "¿Sirve como generador de hash para contraseñas?",
        paragraphs: [
          "Puedes calcular el hash de una contraseña para ver cómo se ve su SHA-256, pero un hash SHA-2 simple no es una forma segura de guardar contraseñas. SHA-2 está diseñado para ser rápido, así que quien obtenga una base de datos filtrada puede probar miles de millones de intentos por segundo, y sin sal (salt) las contraseñas iguales comparten el mismo hash. Para guardar contraseñas necesitas un algoritmo lento y con sal como bcrypt, scrypt o Argon2, y esta herramienta no los incluye.",
          "Además, los hashes son de una sola vía: no existe una conversión de hash a contraseña, solo adivinar. Usa esta herramienta para checksums, integridad de archivos, claves de caché y comparar payloads. Si necesitas una contraseña aleatoria nueva, usa el generador de contraseñas de browsertools.dev; para firmar un mensaje con una clave secreta, usa el generador HMAC.",
        ],
      },
    ],
    howTo: [
      { name: "Agrega tu entrada", text: "Escribe o pega texto en el cuadro, o haz clic en [select file] para calcular el hash de un archivo de tu dispositivo." },
      {
        name: "Revisa los hashes",
        text: "SHA-256, SHA-384 y SHA-512 se calculan juntos y se actualizan mientras escribes.",
      },
      { name: "Copia uno", text: "Usa el botón de copiar junto al algoritmo que necesitas." },
    ],
    faq: [
      {
        question: "¿Qué algoritmos de hash soporta?",
        answer:
          "SHA-256, SHA-384 y SHA-512, los algoritmos SHA-2 disponibles en la API Web Crypto del navegador. No soporta MD5, SHA-1, SHA-3 ni bcrypt.",
      },
      {
        question: "¿Por qué mi hash no coincide con el de la terminal?",
        answer:
          "Casi siempre por un salto de línea al final. echo 'texto' | sha256sum calcula el hash del texto más un salto de línea; usa printf 'texto' | sha256sum para calcular el hash de los caracteres exactos que ve la herramienta.",
      },
      {
        question: "¿Es seguro SHA-256 para guardar contraseñas?",
        answer:
          "No. Es rápido y no usa sal, así que los hashes filtrados son fáciles de romper por fuerza bruta. Guarda las contraseñas con bcrypt, scrypt o Argon2 usando la biblioteca estándar de tu lenguaje o un paquete confiable.",
      },
      {
        question: "¿Se suben mi texto o mis archivos?",
        answer:
          "No. El hash se calcula en tu navegador con la API Web Crypto. Tu entrada nunca sale de tu dispositivo y no necesitas registrarte.",
      },
    ],
  },
};
