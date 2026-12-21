import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "jwt-signer",
  id: "jwt-signer",
  category: "encoders",
  icon: "JWS",
  name: {
    es: "JWT Signer / Verificador HS256",
    en: "JWT Signer / Verifier HS256",
  },
  shortName: {
    es: "JWT Signer",
    en: "JWT Signer",
  },
  description: {
    es: "Firma y verifica JWTs con HS256/HS384/HS512 usando Web Crypto en el navegador.",
    en: "Sign and verify JWTs with HS256/HS384/HS512 using Web Crypto in the browser.",
  },
  keywords: {
    es: [
      "jwt signer",
      "jwt firma",
      "jwt verificar",
      "hs256",
      "hs384",
      "hs512",
      "json web token",
    ],
    en: [
      "jwt signer",
      "jwt builder",
      "jwt verify",
      "hs256",
      "hs384",
      "hs512",
      "json web token",
    ],
  },
  longDescription: {
    es: "Construye y firma JSON Web Tokens con algoritmos HMAC (HS256/HS384/HS512) y verifica tokens existentes contra un secreto. Todo ocurre en el navegador con Web Crypto; ni el secreto ni el payload abandonan tu equipo.",
    en: "Build and sign JSON Web Tokens with HMAC algorithms (HS256/HS384/HS512) and verify existing tokens against a secret. Everything happens in the browser via Web Crypto; neither your secret nor payload leaves your machine.",
  },
  load: () => import("./JwtSignerTool"),
};
