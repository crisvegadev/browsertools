export type FieldType =
  | "uuid"
  | "nanoid"
  | "rowIndex"
  | "firstName"
  | "lastName"
  | "fullName"
  | "email"
  | "username"
  | "phone"
  | "city"
  | "country"
  | "company"
  | "jobTitle"
  | "word"
  | "sentence"
  | "paragraph"
  | "integer"
  | "float"
  | "bool"
  | "date"
  | "datetime"
  | "ipv4"
  | "url"
  | "color"
  | "oneOf";

export interface FieldSpec {
  name: string;
  type: FieldType;
  min?: number;
  max?: number;
  choices?: string[];
}

/* Deterministic PRNG (mulberry32) for reproducible output. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function strHash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const FIRST = [
  "Ada", "Alan", "Grace", "Linus", "Margaret", "Tim", "Barbara", "Donald", "Brian", "Ken",
  "Dennis", "Bjarne", "Guido", "James", "John", "Anita", "Radia", "Hedy", "Frances", "Katherine",
  "Carmen", "Lucia", "Maria", "Pablo", "Diego", "Sofia", "Mateo", "Valentina", "Sebastian", "Camila",
];
const LAST = [
  "Lovelace", "Turing", "Hopper", "Torvalds", "Hamilton", "Berners-Lee", "Liskov", "Knuth", "Kernighan",
  "Thompson", "Ritchie", "Stroustrup", "Rossum", "Gosling", "McCarthy", "Borg", "Perlman", "Lamarr",
  "Allen", "Johnson", "Gomez", "Ramirez", "Garcia", "Lopez", "Martinez", "Fernandez", "Ortiz", "Vega",
];
const CITIES = [
  "Bogota", "Medellin", "Buenos Aires", "Madrid", "Barcelona", "Mexico City", "Lima", "Santiago",
  "Montevideo", "Lisbon", "Berlin", "Paris", "London", "Amsterdam", "Dublin", "New York",
  "Toronto", "Seattle", "Austin", "Denver",
];
const COUNTRIES = [
  "Colombia", "Mexico", "Spain", "Argentina", "Peru", "Chile", "Uruguay", "Portugal", "Germany",
  "France", "UK", "Netherlands", "Ireland", "USA", "Canada",
];
const COMPANIES = [
  "Initech", "Acme", "Globex", "Umbrella", "Hooli", "Pied Piper", "Soylent", "Wayne Enterprises",
  "Stark Industries", "Wonka", "Cyberdyne", "Tyrell", "Oscorp", "Massive Dynamic",
];
const JOBS = [
  "Software Engineer", "Product Manager", "Designer", "Data Scientist", "DevOps Engineer",
  "QA Engineer", "CTO", "CEO", "Tech Lead", "Staff Engineer", "Intern", "SRE",
];
const LOREM = [
  "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit", "sed", "do",
  "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore", "magna", "aliqua",
];
const TLD = ["com", "dev", "io", "app", "co", "net"];

const pick = <T,>(rand: () => number, arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)];

function randInt(rand: () => number, min: number, max: number): number {
  return Math.floor(rand() * (max - min + 1)) + min;
}

function makeSlug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function hexByte(rand: () => number): string {
  return Math.floor(rand() * 256).toString(16).padStart(2, "0");
}

function uuidLike(rand: () => number): string {
  const h = (n: number) => Array.from({ length: n }, () => hexByte(rand)).join("");
  return `${h(4)}-${h(2)}-${h(2).replace(/^./, "4")}-${h(2)}-${h(6)}`;
}

const NANOID_ALPHA = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_-";

function nanoidLike(rand: () => number, len = 21): string {
  let out = "";
  for (let i = 0; i < len; i++) out += NANOID_ALPHA[Math.floor(rand() * NANOID_ALPHA.length)];
  return out;
}

function sentence(rand: () => number, wordCount = 10): string {
  const parts: string[] = [];
  for (let i = 0; i < wordCount; i++) parts.push(pick(rand, LOREM));
  parts[0] = parts[0][0].toUpperCase() + parts[0].slice(1);
  return parts.join(" ") + ".";
}

function paragraph(rand: () => number): string {
  const sentences: string[] = [];
  const count = randInt(rand, 3, 5);
  for (let i = 0; i < count; i++) sentences.push(sentence(rand, randInt(rand, 6, 14)));
  return sentences.join(" ");
}

function dateIso(rand: () => number, withTime: boolean): string {
  const start = Date.UTC(2000, 0, 1);
  const end = Date.UTC(2030, 11, 31);
  const ts = Math.floor(rand() * (end - start)) + start;
  const d = new Date(ts);
  return withTime ? d.toISOString() : d.toISOString().slice(0, 10);
}

export function generateField(spec: FieldSpec, rand: () => number, rowIndex: number): unknown {
  switch (spec.type) {
    case "uuid":      return uuidLike(rand);
    case "nanoid":    return nanoidLike(rand);
    case "rowIndex":  return rowIndex;
    case "firstName": return pick(rand, FIRST);
    case "lastName":  return pick(rand, LAST);
    case "fullName":  return `${pick(rand, FIRST)} ${pick(rand, LAST)}`;
    case "email": {
      const first = makeSlug(pick(rand, FIRST));
      const last = makeSlug(pick(rand, LAST));
      return `${first}.${last}@${pick(rand, ["example", "mail", "acme", "test"])}.${pick(rand, TLD)}`;
    }
    case "username":  return `${makeSlug(pick(rand, FIRST))}${randInt(rand, 1, 9999)}`;
    case "phone":     return `+1-${randInt(rand, 200, 999)}-${randInt(rand, 100, 999)}-${String(randInt(rand, 0, 9999)).padStart(4, "0")}`;
    case "city":      return pick(rand, CITIES);
    case "country":   return pick(rand, COUNTRIES);
    case "company":   return pick(rand, COMPANIES);
    case "jobTitle":  return pick(rand, JOBS);
    case "word":      return pick(rand, LOREM);
    case "sentence":  return sentence(rand);
    case "paragraph": return paragraph(rand);
    case "integer": {
      const min = Number.isFinite(spec.min) ? (spec.min as number) : 0;
      const max = Number.isFinite(spec.max) ? (spec.max as number) : 100;
      return randInt(rand, Math.min(min, max), Math.max(min, max));
    }
    case "float": {
      const min = Number.isFinite(spec.min) ? (spec.min as number) : 0;
      const max = Number.isFinite(spec.max) ? (spec.max as number) : 1;
      const lo = Math.min(min, max);
      const hi = Math.max(min, max);
      return Math.round((lo + rand() * (hi - lo)) * 100) / 100;
    }
    case "bool":      return rand() < 0.5;
    case "date":      return dateIso(rand, false);
    case "datetime":  return dateIso(rand, true);
    case "ipv4":      return `${randInt(rand, 1, 223)}.${randInt(rand, 0, 255)}.${randInt(rand, 0, 255)}.${randInt(rand, 1, 254)}`;
    case "url":       return `https://${makeSlug(pick(rand, COMPANIES))}.${pick(rand, TLD)}/${makeSlug(pick(rand, LOREM))}`;
    case "color":     return `#${hexByte(rand)}${hexByte(rand)}${hexByte(rand)}`;
    case "oneOf":
      return spec.choices && spec.choices.length > 0 ? pick(rand, spec.choices) : null;
  }
}

export interface GenerateOptions {
  count: number;
  seed: string;
  fields: FieldSpec[];
}

export function generateRows(opts: GenerateOptions): Array<Record<string, unknown>> {
  const safeCount = Math.min(10_000, Math.max(0, Math.floor(opts.count)));
  const rand = mulberry32(strHash(opts.seed || "seed"));
  const rows: Array<Record<string, unknown>> = [];
  for (let i = 0; i < safeCount; i++) {
    const row: Record<string, unknown> = {};
    for (const f of opts.fields) {
      row[f.name || f.type] = generateField(f, rand, i + 1);
    }
    rows.push(row);
  }
  return rows;
}

export function rowsToCsv(rows: Array<Record<string, unknown>>): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers.join(",")];
  for (const r of rows) lines.push(headers.map((h) => esc(r[h])).join(","));
  return lines.join("\n");
}

export function rowsToSqlInsert(table: string, rows: Array<Record<string, unknown>>): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const quoteIdent = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const quoteVal = (v: unknown) => {
    if (v === null || v === undefined) return "NULL";
    if (typeof v === "number" || typeof v === "boolean") return String(v);
    return `'${String(v).replace(/'/g, "''")}'`;
  };
  const cols = headers.map(quoteIdent).join(", ");
  const values = rows
    .map((r) => `(${headers.map((h) => quoteVal(r[h])).join(", ")})`)
    .join(",\n  ");
  return `INSERT INTO ${quoteIdent(table)} (${cols}) VALUES\n  ${values};\n`;
}

export const FIELD_TYPE_OPTIONS: Array<{ id: FieldType; label: string }> = [
  { id: "uuid", label: "UUID" },
  { id: "nanoid", label: "NanoID" },
  { id: "rowIndex", label: "Row index" },
  { id: "firstName", label: "First name" },
  { id: "lastName", label: "Last name" },
  { id: "fullName", label: "Full name" },
  { id: "email", label: "Email" },
  { id: "username", label: "Username" },
  { id: "phone", label: "Phone" },
  { id: "city", label: "City" },
  { id: "country", label: "Country" },
  { id: "company", label: "Company" },
  { id: "jobTitle", label: "Job title" },
  { id: "word", label: "Word" },
  { id: "sentence", label: "Sentence" },
  { id: "paragraph", label: "Paragraph" },
  { id: "integer", label: "Integer (min/max)" },
  { id: "float", label: "Float (min/max)" },
  { id: "bool", label: "Boolean" },
  { id: "date", label: "Date (YYYY-MM-DD)" },
  { id: "datetime", label: "Datetime (ISO)" },
  { id: "ipv4", label: "IPv4" },
  { id: "url", label: "URL" },
  { id: "color", label: "Hex color" },
  { id: "oneOf", label: "One of (choices)" },
];
