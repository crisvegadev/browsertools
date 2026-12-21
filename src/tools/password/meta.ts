import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "password-generator",
  id: "password",
  category: "generators",
  icon: "PWD",
  name: { es: "Generador de contraseñas", en: "Password Generator" },
  shortName: { es: "Password", en: "Password" },
  description: {
    es: "Genera contraseñas seguras configurables usando crypto.getRandomValues, 100% en el cliente.",
    en: "Generate secure, configurable passwords using crypto.getRandomValues, 100% client-side.",
  },
  keywords: {
    es: ["password", "contraseña", "generador", "seguro", "random", "crypto", "generador de contraseñas", "contraseña segura", "contraseña aleatoria", "frase de contraseña", "passphrase", "contraseña redis", "contraseña keystore"],
    en: ["password", "generator", "secure", "random", "crypto", "password generator", "configurable password generator", "crypto password generator", "random password", "passphrase generator", "redis password generator", "keystore password generator"],
  },
  longDescription: {
    es: "Crea contraseñas seguras y aleatorias con longitud y reglas configurables para cumplir políticas corporativas o personales. El generador usa criptografía del navegador para producir claves fuertes que puedes copiar al instante y utilizar en gestores de contraseñas o cuentas nuevas.",
    en: "Create secure random passwords with configurable length and character rules to match corporate or personal policies. The generator uses browser cryptography to produce strong credentials you can copy instantly for password managers or new accounts.",
  },
  seoTitle: {
    es: "Generador de contraseñas seguras",
    en: "Secure Password Generator – Configurable",
  },
  seoDescription: {
    es: "Generador de contraseñas configurable: longitud, símbolos, sin ambiguos o frase de palabras, con crypto.getRandomValues. Se crea en tu navegador.",
    en: "Configurable password generator: set length, symbols, no look-alikes or a word passphrase, using crypto.getRandomValues. Made in your browser, never sent.",
  },
  load: () => import("./PasswordTool"),
};
