# browsertools.dev

> La navaja suiza del navegador para devs. Sin servidores, sin cookies, sin anuncios.

Set de utilidades para developers que corre **100% en el navegador**. Todo el procesamiento (hashes, base64, JWT, regex, CIDR, HMAC, etc.) pasa en tu pestaña usando Web APIs nativas. Nada sale de tu máquina.

Hecho con `<3` por [crisvegadev](https://crisvega.dev).

---

## Stack

- **Next.js 15** (App Router, output `standalone`)
- **React 19**
- **TypeScript 5**
- **Tailwind CSS 3**
- **next-intl** (ES / EN)
- **next-themes** (dark por defecto, estilo hacker-terminal)
- Sin backend. Sin base de datos. Sin cuentas.

## Herramientas incluidas

52 herramientas organizadas en 4 categorías:

**encoders** — base64, url, base-encodings, image-base64, numbase, jwt, jwt-signer, hmac, html-entities, string-escape

**generators** — uuid, nanoid, password, hash, lorem, mock-data, qr-code, keypair-generator, gitignore-generator, cidr, chmod, unit-converter

**formatters** — json, json-yaml, json-path, json-to-types, csv-json, xml-formatter, yaml-formatter, html-formatter, sql-formatter, css-minifier, markdown-html, timestamp, color, url-parser, api-request, curl-to-code, log-formatter, css-units, compose-validator

**text** — case, slugify, text-lines, text-stats, diff, regex, regex-explainer, cron-parser, env-parser, mime-type, user-agent

## Privacidad

- **Cero rastreadores de terceros.** El único analytics es [Umami](https://umami.is) — sin cookies, sin fingerprinting, métricas anónimas agregadas. Solo se usa para saber qué herramientas se usan más y priorizar mejoras.
- **Zero data uploaded.** Todo se ejecuta en tu navegador. Abre devtools → Network y compruébalo.
- **Zero ads.** Nunca.

Detalles completos en [`/privacy`](https://browsertools.dev/privacy) y [`/about`](https://browsertools.dev/about).

## Desarrollo local

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

Scripts:

```bash
pnpm build          # build de producción
pnpm start          # sirve el build
pnpm lint           # eslint
pnpm typecheck      # tsc --noEmit
pnpm test           # node --test src/tools/**/*.test.ts
```

Los tests usan el runner nativo de Node con type stripping por defecto: requiere Node >= 22.18 (`engines` en `package.json`, versión recomendada en `.nvmrc`). El Node de algunas distribuciones (por ejemplo el paquete de Ubuntu) viene sin type stripping: usa el binario oficial con `nvm use` o `fnm use`.

## Estructura

```
src/
├── app/[locale]/              # rutas (home, [slug], category, tools, about, privacy)
├── components/                # SiteHeader, Sidebar, DocShell, TerminalWindow, HeroSearch, ...
├── tools/
│   ├── <tool>/
│   │   ├── meta.ts            # nombre, descripción, slug, categoría, keywords (ES/EN)
│   │   ├── logic.ts           # lógica pura testeable
│   │   └── <Tool>Tool.tsx     # componente UI client-side
│   ├── metas.ts               # importa y agrega todos los metas
│   └── registry.ts            # lista central de herramientas (desde metas.ts)
├── i18n/                      # config next-intl
messages/                     # {en,es}/<namespace>.json (en la raíz del repo)
```

### Agregar una herramienta

1. Crear carpeta `src/tools/<slug>/` con `meta.ts`, `logic.ts` (si aplica) y `<Name>Tool.tsx`.
2. Categoría debe ser una de: `encoders | generators | formatters | text`.
3. Importar y agregar el meta en `src/tools/metas.ts`.
4. El slug define la ruta: `/<slug>`.
5. Si la herramienta arranca vacía, dale un ejemplo: `hasExample: true` en `meta.ts` y `useToolExample(() => setInput(EXAMPLE))` en el componente. Usa datos ficticios, nunca credenciales reales.

## Despliegue

Imagen multi-stage basada en `node:24-alpine` con Next.js en modo `standalone`. Escucha en **3081** como usuario no-root.

### Docker local

```bash
docker build -t browsertools .
docker run -d --name browsertools -p 3081:3081 --restart unless-stopped browsertools
```

### Dokploy

Producción se despliega con [Dokploy](https://dokploy.com) directo desde este repositorio:

1. Crea una aplicación con este repo como origen y la rama `main`.
2. Tipo de build: **Dockerfile** (ruta `./Dockerfile`).
3. Puerto del contenedor: **3081**.
4. Activa el auto-deploy para que cada push a `main` publique la nueva versión.

## Contribuir

- ¿Falta una herramienta? [Sugiérela en un issue](https://github.com/crisvegadev/browsertools/issues/new?template=feature.yml).
- ¿Encontraste un bug? [Repórtalo](https://github.com/crisvegadev/browsertools/issues/new?template=bug.yml).
- Para enviar código, lee [`CONTRIBUTING.md`](CONTRIBUTING.md) y [`rules.md`](rules.md).
- Vulnerabilidades: repórtalas en privado, como indica [`SECURITY.md`](SECURITY.md).

## Licencia

[MIT](LICENSE).
