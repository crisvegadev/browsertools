export type Target = "typescript" | "zod" | "go" | "rust";

type Prim = "string" | "number" | "integer" | "boolean" | "null" | "any";

type Schema =
  | { kind: "prim"; types: Set<Prim> }
  | { kind: "array"; items: Schema }
  | { kind: "object"; fields: Map<string, { schema: Schema; optional: boolean }>; typeName?: string }
  | { kind: "union"; options: Schema[] };

function primOf(v: unknown): Prim {
  if (v === null) return "null";
  const t = typeof v;
  if (t === "string") return "string";
  if (t === "boolean") return "boolean";
  if (t === "number") return Number.isInteger(v as number) ? "integer" : "number";
  return "any";
}

function mergePrim(a: Set<Prim>, b: Set<Prim>): Set<Prim> {
  const out = new Set<Prim>([...a, ...b]);
  if (out.has("number") && out.has("integer")) out.delete("integer");
  return out;
}

function infer(value: unknown): Schema {
  if (Array.isArray(value)) {
    let items: Schema = { kind: "prim", types: new Set<Prim>() };
    for (const el of value) items = merge(items, infer(el));
    if (items.kind === "prim" && items.types.size === 0) {
      return { kind: "array", items: { kind: "prim", types: new Set<Prim>(["any"]) } };
    }
    return { kind: "array", items };
  }
  if (value !== null && typeof value === "object") {
    const fields = new Map<string, { schema: Schema; optional: boolean }>();
    for (const [k, v] of Object.entries(value)) {
      fields.set(k, { schema: infer(v), optional: false });
    }
    return { kind: "object", fields };
  }
  return { kind: "prim", types: new Set<Prim>([primOf(value)]) };
}

function merge(a: Schema, b: Schema): Schema {
  if (a.kind === "prim" && a.types.size === 0) return b;
  if (b.kind === "prim" && b.types.size === 0) return a;
  if (a.kind === "prim" && b.kind === "prim") {
    return { kind: "prim", types: mergePrim(a.types, b.types) };
  }
  if (a.kind === "array" && b.kind === "array") {
    return { kind: "array", items: merge(a.items, b.items) };
  }
  if (a.kind === "object" && b.kind === "object") {
    const allKeys = new Set([...a.fields.keys(), ...b.fields.keys()]);
    const fields = new Map<string, { schema: Schema; optional: boolean }>();
    for (const k of allKeys) {
      const af = a.fields.get(k);
      const bf = b.fields.get(k);
      if (af && bf) {
        fields.set(k, { schema: merge(af.schema, bf.schema), optional: af.optional || bf.optional });
      } else if (af) {
        fields.set(k, { schema: af.schema, optional: true });
      } else if (bf) {
        fields.set(k, { schema: bf.schema, optional: true });
      }
    }
    return { kind: "object", fields };
  }
  const options: Schema[] = [];
  const push = (s: Schema) => {
    if (s.kind === "union") options.push(...s.options);
    else options.push(s);
  };
  push(a);
  push(b);
  return { kind: "union", options };
}

function toPascal(s: string): string {
  return (
    s
      .replace(/[^a-zA-Z0-9]+/g, " ")
      .trim()
      .split(/\s+/)
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
      .join("") || "T"
  );
}

function isSafeIdent(s: string): boolean {
  return /^[A-Za-z_][A-Za-z0-9_]*$/.test(s);
}

type NamedObject = { name: string; fields: Map<string, { schema: Schema; optional: boolean }> };

function collectNamed(schema: Schema, rootName: string): NamedObject[] {
  const out: NamedObject[] = [];
  const used = new Set<string>();
  const visit = (s: Schema, suggested: string): Schema => {
    if (s.kind === "object") {
      const base = toPascal(suggested) || "T";
      let name = base;
      let i = 2;
      while (used.has(name)) name = `${base}${i++}`;
      used.add(name);
      const fields = new Map<string, { schema: Schema; optional: boolean }>();
      for (const [k, f] of s.fields) {
        const childName = toPascal(k);
        fields.set(k, { schema: visit(f.schema, childName || name), optional: f.optional });
      }
      out.push({ name, fields });
      return { kind: "object", fields, typeName: name };
    }
    if (s.kind === "array") {
      const itemName = suggested.endsWith("s") ? suggested.slice(0, -1) : `${suggested}Item`;
      return { kind: "array", items: visit(s.items, itemName) };
    }
    if (s.kind === "union") {
      return { kind: "union", options: s.options.map((o) => visit(o, suggested)) };
    }
    return s;
  };
  visit(schema, rootName);
  return out.reverse();
}

function renderTs(schema: Schema): string {
  if (schema.kind === "prim") {
    if (schema.types.size === 0) return "unknown";
    const list = [...schema.types].map((p) => {
      if (p === "integer") return "number";
      if (p === "any") return "unknown";
      return p;
    });
    return [...new Set(list)].sort().join(" | ");
  }
  if (schema.kind === "array") return `${renderTs(schema.items)}[]`;
  if (schema.kind === "object") {
    if (schema.typeName) return schema.typeName;
    const inner = [...schema.fields]
      .map(
        ([k, f]) =>
          `  ${isSafeIdent(k) ? k : JSON.stringify(k)}${f.optional ? "?" : ""}: ${renderTs(f.schema)};`,
      )
      .join("\n");
    return `{\n${inner}\n}`;
  }
  return schema.options.map(renderTs).join(" | ");
}

export function emitTypeScript(schema: Schema, rootName: string): string {
  const named = collectNamed(schema, rootName);
  if (named.length === 0) {
    return `export type ${toPascal(rootName)} = ${renderTs(schema)};\n`;
  }
  return (
    named
      .map((o) => {
        const body = [...o.fields]
          .map(
            ([k, f]) =>
              `  ${isSafeIdent(k) ? k : JSON.stringify(k)}${f.optional ? "?" : ""}: ${renderTs(f.schema)};`,
          )
          .join("\n");
        return `export interface ${o.name} {\n${body}\n}`;
      })
      .join("\n\n") + "\n"
  );
}

function renderZod(schema: Schema): string {
  if (schema.kind === "prim") {
    if (schema.types.size === 0) return "z.unknown()";
    const parts = [...schema.types].map((p) => {
      if (p === "string") return "z.string()";
      if (p === "integer") return "z.number().int()";
      if (p === "number") return "z.number()";
      if (p === "boolean") return "z.boolean()";
      if (p === "null") return "z.null()";
      return "z.unknown()";
    });
    return parts.length === 1 ? parts[0] : `z.union([${parts.join(", ")}])`;
  }
  if (schema.kind === "array") return `z.array(${renderZod(schema.items)})`;
  if (schema.kind === "object") {
    if (schema.typeName) return `${schema.typeName}Schema`;
    const inner = [...schema.fields]
      .map(
        ([k, f]) =>
          `  ${isSafeIdent(k) ? k : JSON.stringify(k)}: ${renderZod(f.schema)}${f.optional ? ".optional()" : ""},`,
      )
      .join("\n");
    return `z.object({\n${inner}\n})`;
  }
  return `z.union([${schema.options.map(renderZod).join(", ")}])`;
}

export function emitZod(schema: Schema, rootName: string): string {
  const named = collectNamed(schema, rootName);
  const header = `import { z } from "zod";\n\n`;
  if (named.length === 0) {
    const n = toPascal(rootName);
    return `${header}export const ${n}Schema = ${renderZod(schema)};\nexport type ${n} = z.infer<typeof ${n}Schema>;\n`;
  }
  const body = named
    .map((o) => {
      const inner = [...o.fields]
        .map(
          ([k, f]) =>
            `  ${isSafeIdent(k) ? k : JSON.stringify(k)}: ${renderZod(f.schema)}${f.optional ? ".optional()" : ""},`,
        )
        .join("\n");
      return `export const ${o.name}Schema = z.object({\n${inner}\n});\nexport type ${o.name} = z.infer<typeof ${o.name}Schema>;`;
    })
    .join("\n\n");
  return header + body + "\n";
}

function renderGo(schema: Schema): string {
  if (schema.kind === "prim") {
    if (schema.types.size === 0) return "any";
    if (schema.types.size === 1) {
      const p = [...schema.types][0];
      if (p === "string") return "string";
      if (p === "integer") return "int64";
      if (p === "number") return "float64";
      if (p === "boolean") return "bool";
      return "any";
    }
    return "any";
  }
  if (schema.kind === "array") return `[]${renderGo(schema.items)}`;
  if (schema.kind === "object") {
    if (schema.typeName) return schema.typeName;
    return "map[string]any";
  }
  return "any";
}

export function emitGo(schema: Schema, rootName: string): string {
  const named = collectNamed(schema, rootName);
  if (named.length === 0) {
    return `type ${toPascal(rootName)} ${renderGo(schema)}\n`;
  }
  return (
    named
      .map((o) => {
        const body = [...o.fields]
          .map(([k, f]) => {
            const fieldName = toPascal(k);
            const goType = f.optional ? `*${renderGo(f.schema)}` : renderGo(f.schema);
            const tag = f.optional ? `${k},omitempty` : k;
            return `    ${fieldName} ${goType} \`json:"${tag}"\``;
          })
          .join("\n");
        return `type ${o.name} struct {\n${body}\n}`;
      })
      .join("\n\n") + "\n"
  );
}

function renderRust(schema: Schema): string {
  if (schema.kind === "prim") {
    if (schema.types.size === 0) return "serde_json::Value";
    if (schema.types.size === 1) {
      const p = [...schema.types][0];
      if (p === "string") return "String";
      if (p === "integer") return "i64";
      if (p === "number") return "f64";
      if (p === "boolean") return "bool";
      return "serde_json::Value";
    }
    return "serde_json::Value";
  }
  if (schema.kind === "array") return `Vec<${renderRust(schema.items)}>`;
  if (schema.kind === "object") {
    if (schema.typeName) return schema.typeName;
    return "serde_json::Value";
  }
  return "serde_json::Value";
}

const RUST_KEYWORDS = new Set([
  "type", "ref", "move", "self", "fn", "let", "mut", "struct", "enum", "impl", "trait",
  "match", "return", "use", "mod", "pub", "crate", "super", "where", "async", "await",
  "as", "box", "break", "const", "continue", "else", "extern", "false", "for", "if", "in",
  "loop", "static", "true", "unsafe", "while",
]);

function toSnake(s: string): string {
  return (
    s
      .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
      .replace(/[^a-zA-Z0-9]+/g, "_")
      .toLowerCase()
      .replace(/^_+|_+$/g, "") || "field"
  );
}

export function emitRust(schema: Schema, rootName: string): string {
  const named = collectNamed(schema, rootName);
  const header = `use serde::{Deserialize, Serialize};\n\n`;
  if (named.length === 0) {
    return `${header}pub type ${toPascal(rootName)} = ${renderRust(schema)};\n`;
  }
  const body = named
    .map((o) => {
      const inner = [...o.fields]
        .map(([k, f]) => {
          let field = toSnake(k);
          if (RUST_KEYWORDS.has(field)) field = `r#${field}`;
          const bareField = field.replace(/^r#/, "");
          const rename = bareField !== k ? `    #[serde(rename = "${k}")]\n` : "";
          const ty = f.optional ? `Option<${renderRust(f.schema)}>` : renderRust(f.schema);
          return `${rename}    pub ${field}: ${ty},`;
        })
        .join("\n");
      return `#[derive(Debug, Clone, Serialize, Deserialize)]\npub struct ${o.name} {\n${inner}\n}`;
    })
    .join("\n\n");
  return header + body + "\n";
}

export function jsonToTypes(json: string, target: Target, rootName = "Root"): string {
  const parsed = JSON.parse(json) as unknown;
  const schema = infer(parsed);
  switch (target) {
    case "typescript": return emitTypeScript(schema, rootName);
    case "zod":        return emitZod(schema, rootName);
    case "go":         return emitGo(schema, rootName);
    case "rust":       return emitRust(schema, rootName);
  }
}
