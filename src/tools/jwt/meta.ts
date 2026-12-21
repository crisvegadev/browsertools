import type { ToolMeta } from "../types";

export const meta: ToolMeta = {
  slug: "jwt-decoder",
  id: "jwt",
  category: "encoders",
  hasExample: true,
  icon: "JWT",
  name: { es: "JWT Decoder", en: "JWT Decoder" },
  shortName: { es: "JWT", en: "JWT" },
  description: {
    es: "Decodifica header y payload de un JSON Web Token localmente, sin enviarlo a ningún servidor.",
    en: "Decode header and payload of a JSON Web Token locally, without sending it to any server.",
  },
  keywords: {
    es: ["jwt", "json web token", "decoder", "decodificar", "token"],
    en: ["jwt", "json web token", "decoder", "token", "auth"],
  },
  longDescription: {
    es: "Decodifica tokens JWT para inspeccionar header y payload en formato legible sin exponer credenciales en servicios externos. Esta herramienta te ayuda a revisar claims, expiración (`exp`), issuer (`iss`) y audiencia (`aud`) durante debugging de autenticación y autorización.",
    en: "Decode JWT tokens to inspect header and payload in readable form without exposing credentials to external services. This tool helps you review claims, expiration (`exp`), issuer (`iss`), and audience (`aud`) while debugging authentication and authorization flows.",
  },
  load: () => import("./JwtTool"),
};
