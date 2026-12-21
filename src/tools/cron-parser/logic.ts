/**
 * Cron parsing logic: structure in, structure out.
 *
 * `parseCron` is total — every string returns a result, nothing throws — and it
 * knows nothing about display. Each accepted field comes back as a `kind` plus
 * parsed numbers and the tokens exactly as authored, so the UI can build a
 * sentence from message keys instead of echoing a raw step token back at the user.
 *
 * Pure module: no imports at all, only ECMAScript builtins. No phrase, label, or
 * display name lives here; that is `describe.ts`.
 */

export type CronErrorCode =
  | "invalid-field-count"
  | "invalid-syntax"
  | "value-out-of-range"
  | "invalid-range-order"
  | "invalid-step";

export const CRON_ERROR_CODES: readonly CronErrorCode[] = [
  "invalid-field-count",
  "invalid-syntax",
  "value-out-of-range",
  "invalid-range-order",
  "invalid-step",
];

export type CronField = "seconds" | "minute" | "hour" | "dayOfMonth" | "month" | "dayOfWeek";

export type CronKind = "every" | "value" | "range" | "list" | "step";

export interface CronFieldResult {
  kind: CronKind;
  /** The operands as authored, in source order (`["MON","FRI"]`, `["*","5"]`). */
  tokens: string[];
  /** Normalized numbers in source order; weekday 7 arrives as Sunday (0). */
  values: number[];
  /** Present for `range` and `step`. */
  lower?: number;
  upper?: number;
  /** Present for `step`. */
  interval?: number;
  /** Present for `list`: each member is itself a non-list result. */
  entries?: CronFieldResult[];
}

export interface CronFields {
  minute: CronFieldResult;
  hour: CronFieldResult;
  dayOfMonth: CronFieldResult;
  month: CronFieldResult;
  dayOfWeek: CronFieldResult;
}

export interface CronSuccess {
  ok: true;
  /** Present only for the 6-field form. */
  seconds?: CronFieldResult;
  fields: CronFields;
}

export interface CronFailure {
  ok: false;
  code: CronErrorCode;
  /** Which field failed, when the failure is field-scoped. */
  field?: CronField;
  /** The offending operand, when it is a single token. Never rendered verbatim. */
  token?: string;
  /** Observed field count, for `invalid-field-count`. */
  fieldCount?: number;
}

export type CronResult = CronSuccess | CronFailure;

interface FieldSpec {
  field: CronField;
  /** Smallest legal value, and the start of a whole-field step. */
  min: number;
  /** Largest value a range or step may run to. */
  max: number;
  /** Ceiling for a standalone number when it differs from `max` (weekday `7`). */
  acceptMax?: number;
  /** Three-letter names this field understands, in value order. */
  names?: readonly string[];
}

const MONTH_TOKENS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const WEEKDAY_TOKENS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

const SECONDS: FieldSpec = { field: "seconds", min: 0, max: 59 };
const MINUTE: FieldSpec = { field: "minute", min: 0, max: 59 };
const HOUR: FieldSpec = { field: "hour", min: 0, max: 23 };
const DAY_OF_MONTH: FieldSpec = { field: "dayOfMonth", min: 1, max: 31 };
const MONTH: FieldSpec = { field: "month", min: 1, max: 12, names: MONTH_TOKENS };
// `7` is accepted as an alias for Sunday; every weekday number lands in 0..6.
const DAY_OF_WEEK: FieldSpec = { field: "dayOfWeek", min: 0, max: 6, acceptMax: 7, names: WEEKDAY_TOKENS };

const FIVE_FIELDS: readonly FieldSpec[] = [MINUTE, HOUR, DAY_OF_MONTH, MONTH, DAY_OF_WEEK];
const SIX_FIELDS: readonly FieldSpec[] = [SECONDS, ...FIVE_FIELDS];

function fail(code: CronErrorCode, field?: CronField, token?: string, fieldCount?: number): CronFailure {
  const result: CronFailure = { ok: false, code };
  if (field !== undefined) result.field = field;
  if (token !== undefined) result.token = token;
  if (fieldCount !== undefined) result.fieldCount = fieldCount;
  return result;
}

function isFailure(parsed: CronFieldResult | CronFailure): parsed is CronFailure {
  return (parsed as { ok?: boolean }).ok === false;
}

/** Weekday `7` is Sunday; everything else is already in its field's domain. */
function normalize(spec: FieldSpec, value: number): number {
  return spec.field === "dayOfWeek" && value === 7 ? 0 : value;
}

/** One operand: a number inside the field's domain, or a supported name. */
function parseOperand(spec: FieldSpec, token: string): CronFieldResult | CronFailure {
  if (/^[0-9]+$/.test(token)) {
    const value = Number(token);
    if (value < spec.min || value > (spec.acceptMax ?? spec.max)) {
      return fail("value-out-of-range", spec.field, token);
    }
    return { kind: "value", tokens: [token], values: [normalize(spec, value)], lower: normalize(spec, value) };
  }
  if (spec.names !== undefined && /^[A-Za-z]{3}$/.test(token)) {
    const index = spec.names.indexOf(token.toUpperCase());
    if (index === -1) return fail("invalid-syntax", spec.field, token);
    return { kind: "value", tokens: [token], values: [spec.min + index], lower: spec.min + index };
  }
  return fail("invalid-syntax", spec.field, token);
}

function parseBounded(spec: FieldSpec, head: string): CronFieldResult | CronFailure {
  const bounds = head.split("-");
  if (bounds.length !== 2) return fail("invalid-syntax", spec.field, head);
  const lower = parseOperand(spec, bounds[0]);
  if (isFailure(lower)) return lower;
  const upper = parseOperand(spec, bounds[1]);
  if (isFailure(upper)) return upper;
  if (lower.values[0] > upper.values[0]) return fail("invalid-range-order", spec.field);
  return {
    kind: "range",
    tokens: [...lower.tokens, ...upper.tokens],
    values: [lower.values[0], upper.values[0]],
    lower: lower.values[0],
    upper: upper.values[0],
  };
}

/** Step forms: star-step, range-step, value-step — names resolved where legal. */
function parseEntry(spec: FieldSpec, source: string): CronFieldResult | CronFailure {
  if (source === "*") return { kind: "every", tokens: ["*"], values: [] };

  const slash = source.indexOf("/");
  const head = slash === -1 ? source : source.slice(0, slash);
  const stepToken = slash === -1 ? undefined : source.slice(slash + 1);
  if (stepToken !== undefined && stepToken.indexOf("/") !== -1) {
    return fail("invalid-syntax", spec.field, source);
  }

  let bounds: CronFieldResult | CronFailure;
  if (head === "*") {
    bounds = { kind: "every", tokens: ["*"], values: [], lower: spec.min, upper: spec.max };
  } else if (head.indexOf("-") !== -1) {
    bounds = parseBounded(spec, head);
  } else {
    bounds = parseOperand(spec, head);
  }
  if (isFailure(bounds)) return bounds;

  if (stepToken === undefined) {
    if (head === "*") return fail("invalid-syntax", spec.field, source);
    if (bounds.kind === "range") return bounds;
    return { kind: "value", tokens: bounds.tokens, values: bounds.values, lower: bounds.values[0] };
  }

  if (!/^[0-9]+$/.test(stepToken)) return fail("invalid-syntax", spec.field, stepToken);
  const interval = Number(stepToken);
  if (interval === 0) return fail("invalid-step", spec.field, stepToken);

  // `*/n` and `a/n` run to the field maximum; `a-b/n` keeps its explicit span.
  const lower = bounds.lower ?? spec.min;
  const upper = bounds.upper ?? spec.max;
  return {
    kind: "step",
    tokens: [...bounds.tokens, stepToken],
    values: [lower, upper, interval],
    lower,
    upper,
    interval,
  };
}

function parseField(spec: FieldSpec, source: string): CronFieldResult | CronFailure {
  const pieces = source.split(",");
  if (pieces.length === 1) return parseEntry(spec, pieces[0]);

  const entries: CronFieldResult[] = [];
  const tokens: string[] = [];
  const values: number[] = [];
  for (const piece of pieces) {
    const entry = parseEntry(spec, piece);
    if (isFailure(entry)) return entry;
    entries.push(entry);
    tokens.push(...entry.tokens);
    values.push(...entry.values);
  }
  return { kind: "list", tokens, values, entries };
}

export function parseCron(expr: string): CronResult {
  const trimmed = typeof expr === "string" ? expr.trim() : "";

  // Macros are a different grammar; name the token instead of guessing a shape.
  if (trimmed.length > 0 && trimmed[0] === "@" && !/\s/.test(trimmed)) {
    return fail("invalid-syntax", undefined, trimmed);
  }

  const sources = trimmed.length === 0 ? [] : trimmed.split(/\s+/);
  const specs = sources.length === 6 ? SIX_FIELDS : sources.length === 5 ? FIVE_FIELDS : null;
  if (specs === null) return fail("invalid-field-count", undefined, undefined, sources.length);

  let seconds: CronFieldResult | undefined;
  const parsed: CronFieldResult[] = [];
  for (let index = 0; index < specs.length; index += 1) {
    const result = parseField(specs[index], sources[index]);
    if (isFailure(result)) return result;
    if (specs[index] === SECONDS) seconds = result;
    else parsed.push(result);
  }

  const result: CronSuccess = {
    ok: true,
    fields: {
      minute: parsed[0],
      hour: parsed[1],
      dayOfMonth: parsed[2],
      month: parsed[3],
      dayOfWeek: parsed[4],
    },
  };
  if (seconds !== undefined) result.seconds = seconds;
  return result;
}
