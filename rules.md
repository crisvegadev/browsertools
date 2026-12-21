# RULES & ENFORCEMENT (browsertools.dev)

Estas reglas son **obligatorias** y aplican al proyecto actual: Next.js + herramientas **100% client-side** (sin API ni DB).

Si un cambio viola estas reglas, se corrige antes de merge.

---

## 1) Principios base (no negociables)

- SOLID, DRY, KISS, SoC.
- Preferir simplicidad mantenible sobre “quick fixes”.
- No duplicar lógica cuando pueda extraerse a utilidades compartidas.

---

## 2) Arquitectura real del repo (obligatoria)

Estructura vigente:

- `src/app/[locale]/...` rutas y páginas.
- `src/components/...` componentes reutilizables.
- `src/tools/<tool>/` por herramienta:
  - `meta.ts` (SEO/metadata de la herramienta)
  - `logic.ts` (lógica pura)
  - `<Name>Tool.tsx` (UI)
- `src/tools/shared/...` utilidades transversales.
- `src/i18n/...` enrutado e internacionalización.
- `messages/en/*.json` y `messages/es/*.json` (mensajes por namespace).

Regla: **No introducir capas de backend ficticias** (repositories/services/actions) si la app no las necesita.

---

## 3) Dependencias y límites por capa

- `logic.ts`: sin React, sin DOM, sin Next.js.
- `Tool.tsx`: UI + estado + llamadas a lógica pura.
- `meta.ts`: solo metadatos; no lógica de ejecución.
- `shared/*`: helpers genéricos reutilizables.

Prohibido:

- Lógica de negocio compleja directamente en JSX cuando puede vivir en `logic.ts`.
- Acoplar una herramienta con otra sin interfaz clara.

---

## 4) Regla de producto (transparencia)

- **Sin API propia para procesamiento de herramientas.**
- Todo cálculo/parsing/encoding se ejecuta en el navegador del usuario.
- No enviar inputs de herramientas a servicios remotos.

Excepción: recursos estáticos públicos del sitio (fuentes/scripts permitidos por política del proyecto).

---

## 5) i18n y routing (obligatorio)

- Navegación interna usando `@/i18n/navigation` (no `next/link` directo para rutas internas).
- Toda UI visible al usuario debe tener claves ES/EN.
- Mantener consistencia de slugs, metadata, canonical y alternates por locale.

---

## 6) SEO técnico mínimo por herramienta

Cada herramienta debe tener:

- `title`, `description`, `keywords` útiles y no genéricas.
- contenido claro de “What this tool does”.
- slug legible y estable.

No introducir keyword stuffing ni metadatos engañosos.

---

## 7) Seguridad

- No hardcodear secretos.
- No exponer datos sensibles en cliente.
- Mantener headers de seguridad en `next.config.ts` sin romper funcionamiento.
- Validar/parsing defensivo de inputs de usuario en cada herramienta.

---

## 8) Performance y UX

- Evitar trabajo innecesario en render.
- Usar memoización solo cuando aporte valor real.
- Mantener interacción fluida en mobile y desktop.
- No agregar dependencias pesadas sin justificar beneficio.

---

## 9) Calidad de código

Obligatorio antes de cerrar cambios:

- `pnpm lint`
- `pnpm typecheck`
- `pnpm build`


---

## 10) Testing

- Prioridad: tests de `logic.ts` (funciones puras y casos borde).
- Evitar tests frágiles de implementación visual.
- Si se modifica lógica crítica, se agrega o actualiza test correspondiente.

---

## 11) Cambios de diseño

Este archivo define prácticas de ingeniería y arquitectura.

- No usar estas reglas para imponer rediseños visuales no solicitados.
- Ajustes visuales solo si corrigen bugs de usabilidad/accesibilidad o si son requeridos explícitamente.

---

## 12) Regla final

Si algo “funciona rápido” pero degrada mantenibilidad, seguridad, SEO técnico o transparencia del producto, **no se mergea**.
