import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  parseCron,
  CRON_ERROR_CODES,
  type CronFieldResult,
  type CronSuccess,
} from "./logic.ts";
import {
  describeCron,
  describeError,
  renderLines,
  MONTH_NAMES,
  WEEKDAY_NAMES,
} from "./describe.ts";

/**
 * Contract under test (specs/cron-parser/spec.md): `parseCron` is total and returns
 * STRUCTURE only (kind + parsed values + authored tokens). Prose is composed from
 * message keys, so an accepted field can never be rendered by echoing raw input.
 */

const CRON_EN = readCron("en");
const CRON_ES = readCron("es");

function readCron(locale: "en" | "es"): Record<string, any> {
  const path = fileURLToPath(new URL(`../../../messages/${locale}/tools.json`, import.meta.url));
  return JSON.parse(readFileSync(path, "utf8"))["cron-parser"];
}

function ok(expr: string): CronSuccess {
  const result = parseCron(expr);
  assert.equal(result.ok, true, `${JSON.stringify(expr)} must parse, got ${JSON.stringify(result)}`);
  return result as CronSuccess;
}

function failure(expr: string): { code: string; field?: string; token?: string; fieldCount?: number } {
  const result = parseCron(expr);
  assert.equal(result.ok, false, `${JSON.stringify(expr)} must not parse, got ${JSON.stringify(result)}`);
  return result as unknown as { code: string; field?: string; token?: string; fieldCount?: number };
}

/** Shorthand for the one field a case cares about. */
function fieldOf(expr: string, field: keyof CronSuccess["fields"] | "seconds"): CronFieldResult {
  const parsed = ok(expr);
  if (field === "seconds") {
    assert.ok(parsed.seconds, `6-field form must expose seconds: ${expr}`);
    return parsed.seconds;
  }
  return parsed.fields[field];
}

// --- one structured kind per supported syntax --------------------------------

test("star-star-star is every; a bare number is a value", () => {
  const every = fieldOf("* * * * *", "minute");
  assert.equal(every.kind, "every");
  assert.deepEqual(every.values, []);
  const dom = fieldOf("0 0 15 * *", "dayOfMonth");
  assert.equal(dom.kind, "value");
  assert.deepEqual(dom.values, [15]);
  assert.deepEqual(dom.tokens, ["15"]);
});

test("*/5 is a step whose start is the field minimum", () => {
  const minute = fieldOf("*/5 * * * *", "minute");
  assert.equal(minute.kind, "step");
  assert.equal(minute.interval, 5);
  assert.equal(minute.lower, 0, "a whole-field step starts at the field minimum");
  assert.equal(minute.upper, 59, "a whole-field step runs to the field maximum");
  assert.deepEqual(minute.tokens, ["*", "5"]);
});

test("1-5 is a range with its bounds parsed", () => {
  const dow = fieldOf("0 0 * * SUN-SAT", "dayOfWeek");
  assert.equal(dow.kind, "range");
  assert.equal(dow.lower, 0);
  assert.equal(dow.upper, 6);
  const minute = fieldOf("0 0 * * *", "minute");
  assert.equal(minute.kind, "value");
  const range = fieldOf("10-20 0 * * *", "minute");
  assert.equal(range.kind, "range");
  assert.deepEqual(range.values, [10, 20]);
  assert.deepEqual(range.tokens, ["10", "20"]);
});

test("0,30 is a list in source order", () => {
  const minute = fieldOf("0,30 * * * *", "minute");
  assert.equal(minute.kind, "list");
  assert.deepEqual(minute.values, [0, 30]);
  assert.deepEqual(minute.tokens, ["0", "30"]);
  assert.deepEqual(minute.entries?.map((e) => e.kind), ["value", "value"]);
});

test("0-30/5 is a step with explicit bounds", () => {
  const minute = fieldOf("0-30/5 * * * *", "minute");
  assert.equal(minute.kind, "step");
  assert.equal(minute.lower, 0);
  assert.equal(minute.upper, 30);
  assert.equal(minute.interval, 5);
});

test("a/n is a step from a to the field maximum", () => {
  const minute = fieldOf("10/5 * * * *", "minute");
  assert.equal(minute.kind, "step");
  assert.equal(minute.lower, 10);
  assert.equal(minute.upper, 59);
  assert.equal(minute.interval, 5);

  const hour = fieldOf("0 8/2 * * *", "hour");
  assert.equal(hour.kind, "step");
  assert.equal(hour.lower, 8);
  assert.equal(hour.upper, 23);
  assert.equal(hour.interval, 2);

  const dow = fieldOf("0 0 * * MON/2", "dayOfWeek");
  assert.equal(dow.kind, "step");
  assert.equal(dow.lower, 1);
  assert.equal(dow.upper, 6, "the weekday field tops out at Saturday");
  assert.equal(dow.interval, 2);
});

test("a list may mix kinds", () => {
  const dow = fieldOf("0 0 * * 1,MON-FRI,SUN", "dayOfWeek");
  assert.equal(dow.kind, "list");
  assert.deepEqual(dow.entries?.map((e) => e.kind), ["value", "range", "value"]);
  assert.deepEqual(dow.values, [1, 1, 5, 0]);
  const stepped = fieldOf("0,10-20/5,45 * * * *", "minute");
  assert.equal(stepped.kind, "list");
  assert.deepEqual(stepped.entries?.map((e) => e.kind), ["value", "step", "value"]);
});

// --- names, the weekday 7 alias, and where names are meaningless -------------

test("month names resolve to numbers and keep the authored token", () => {
  for (const token of ["JAN", "jan", "Jan"]) {
    const month = fieldOf(`0 0 * ${token} *`, "month");
    assert.equal(month.kind, "value", `${token} must parse as a value`);
    assert.deepEqual(month.values, [1], `${token} must resolve to month 1`);
    assert.deepEqual(month.tokens, [token], "the display token must be retained verbatim");
  }
  assert.deepEqual(fieldOf("0 0 * DEC *", "month").values, [12]);
});

test("a list of month names keeps order and tokens", () => {
  const month = fieldOf("0 0 * JAN,MAR,DEC *", "month");
  assert.equal(month.kind, "list");
  assert.deepEqual(month.values, [1, 3, 12]);
  assert.deepEqual(month.tokens, ["JAN", "MAR", "DEC"]);
});

test("weekday names parse in value, range and list positions", () => {
  const dow = fieldOf("0 0 * * MON-FRI", "dayOfWeek");
  assert.equal(dow.kind, "range");
  assert.deepEqual(dow.values, [1, 5]);
  assert.deepEqual(dow.tokens, ["MON", "FRI"]);
  assert.deepEqual(fieldOf("0 0 * * SUN", "dayOfWeek").values, [0]);
  assert.deepEqual(fieldOf("0 0 * * SAT", "dayOfWeek").values, [6]);
  const monthInWeekday = failure("0 0 * * JAN");
  assert.equal(monthInWeekday.code, "invalid-syntax", "month names are not weekday names");
});

test("weekday 7 is Sunday, equivalent to 0", () => {
  const seven = fieldOf("0 0 * * 7", "dayOfWeek");
  const zero = fieldOf("0 0 * * 0", "dayOfWeek");
  assert.deepEqual(seven.values, [0]);
  assert.deepEqual(zero.values, [0]);
  assert.deepEqual(seven.tokens, ["7"], "the authored token stays available for display");
  assert.deepEqual(zero.tokens, ["0"]);
  assert.deepEqual(fieldOf("0 0 * * SUN", "dayOfWeek").values, [0]);
});

test("a weekday 7 upper bound is not a wrap-around", () => {
  // 7 normalizes to Sunday (0) before the range is built, so `1-7` reads reversed.
  const result = failure("0 0 * * 1-7");
  assert.equal(result.code, "invalid-range-order");
  assert.equal(result.field, "dayOfWeek");
});

// --- field count -------------------------------------------------------------

test("five-field form parses with seconds absent", () => {
  const parsed = ok("0 0 * * *");
  assert.equal(parsed.seconds, undefined, "the 5-field form has no seconds field");
  assert.deepEqual(Object.keys(parsed.fields), ["minute", "hour", "dayOfMonth", "month", "dayOfWeek"]);
});

test("six-field form parses with a leading seconds field", () => {
  const parsed = ok("30 */2 * * * 1-5");
  assert.ok(parsed.seconds, "6-field form must expose seconds");
  assert.equal(parsed.seconds.kind, "value");
  assert.deepEqual(parsed.seconds.values, [30]);
  assert.equal(parsed.fields.minute.kind, "step");
  assert.equal(parsed.fields.minute.interval, 2);
  assert.equal(parsed.fields.dayOfWeek.kind, "range");
});

test("tabs and repeated spaces between fields are ignored", () => {
  assert.deepEqual(ok("\t0   0  \t *  *   *\t").fields.minute.values, [0]);
  assert.deepEqual(ok(" 30  */2   *  *  *  1-5 ").seconds?.values, [30]);
});

test("wrong field counts are structured invalid-field-count", () => {
  const cases: Array<[string, number]> = [
    ["0 0 * *", 4],
    ["0 0 * * * * *", 7],
    ["", 0],
    ["   \n\t ", 0],
    ["0", 1],
  ];
  for (const [expr, count] of cases) {
    const result = failure(expr);
    assert.equal(result.code, "invalid-field-count", `${JSON.stringify(expr)} → ${result.code}`);
    assert.equal(result.fieldCount, count, `observed field count must be reported for ${JSON.stringify(expr)}`);
  }
});

// --- validation --------------------------------------------------------------

test("out-of-range values name the field and the token", () => {
  const cases: Array<[string, string, string]> = [
    ["75 * * * *", "minute", "75"],
    ["0 24 * * *", "hour", "24"],
    ["0 0 0 * *", "dayOfMonth", "0"],
    ["0 0 32 * *", "dayOfMonth", "32"],
    ["0 0 * 13 *", "month", "13"],
    ["0 0 * 0 *", "month", "0"],
    ["60 * * * * *", "seconds", "60"],
    ["0 0 * * 8", "dayOfWeek", "8"],
    ["10-75 * * * *", "minute", "75"],
    ["0 0 * 1-13 *", "month", "13"],
  ];
  for (const [expr, field, token] of cases) {
    const result = failure(expr);
    assert.equal(result.code, "value-out-of-range", `${expr} → ${result.code}`);
    assert.equal(result.field, field, `${expr} must name ${field}`);
    assert.equal(result.token, token, `${expr} must name token ${token}`);
  }
});

test("a reversed range is invalid, never a wrap-around", () => {
  const result = failure("0 0 * * 5-1");
  assert.equal(result.code, "invalid-range-order");
  assert.equal(result.field, "dayOfWeek");
  assert.equal(result.token, undefined, "range order names the field, not a fabricated value");
});

test("a zero step is invalid-step", () => {
  for (const expr of ["*/0 * * * *", "0-30/0 * * * *", "10/0 * * * *"]) {
    const result = failure(expr);
    assert.equal(result.code, "invalid-step", `${expr} → ${result.code}`);
    assert.equal(result.field, "minute");
  }
});

test("a step larger than its span stays a step, never every", () => {
  const minute = fieldOf("0-3/5 * * * *", "minute");
  assert.equal(minute.kind, "step");
  assert.equal(minute.interval, 5);
  assert.equal(minute.lower, 0);
  assert.equal(minute.upper, 3);
});

test("unsupported syntax degrades to structured invalid-syntax", () => {
  const exprs: Array<[string, string]> = [
    ["? * * * *", "minute"],
    ["L * * * *", "minute"],
    ["W * * * *", "minute"],
    ["# * * * *", "minute"],
    ["*/2/3 * * * *", "minute"],
    ["abc * * * *", "minute"],
    ["JAN * * * *", "minute"],
    ["0 SUN * * *", "hour"],
    ["0 0 MON * *", "dayOfMonth"],
    ["30 JAN * * * *", "minute"],
    ["0 0 * SUN *", "month"],
    ["1- * * * *", "minute"],
    ["-5 * * * *", "minute"],
    [", * * * *", "minute"],
    ["0, * * * *", "minute"],
    ["0,,30 * * * *", "minute"],
    ["5 5 5 5 5-1-2", "dayOfWeek"],
    ["0 0 * * MON-TUE-WED", "dayOfWeek"],
    ["*/ * * * *", "minute"],
    ["/5 * * * *", "minute"],
  ];
  for (const [expr, field] of exprs) {
    const result = failure(expr);
    assert.equal(result.code, "invalid-syntax", `${expr} → ${result.code}`);
    assert.equal(result.field, field, `${expr} must name the offending field`);
  }
});

test("macros are rejected with the offending token named", () => {
  for (const macro of ["@daily", "@yearly", "@weekly", "@monthly", "@hourly"]) {
    const result = failure(macro);
    assert.ok(
      result.code === "invalid-syntax" || result.code === "invalid-field-count",
      `${macro} → ${result.code}`,
    );
    assert.ok(!result.field, `${macro} has no field to name`);
  }
  assert.equal(failure("@daily").token, "@daily");
});

test("error codes come from the closed set", () => {
  assert.deepEqual(
    [...(CRON_ERROR_CODES as readonly string[])].sort(),
    ["invalid-field-count", "invalid-range-order", "invalid-step", "invalid-syntax", "value-out-of-range"],
  );
  const probes = [
    "",
    " ",
    "*",
    "* * * * *",
    "* * * * * *",
    "*/0 * * * *",
    "0 0 * * 5-1",
    "75 * * * *",
    "? * * * *",
    "@yearly",
    "0 0 1-31/2 JAN SUN",
    "0 0 * * SUN-SAT/2",
    "not a cron",
  ];
  for (const expr of probes) {
    const result = parseCron(expr) as { ok: boolean; code?: string };
    if (!result.ok) {
      assert.ok(
        (CRON_ERROR_CODES as readonly string[]).includes(result.code as string),
        `${JSON.stringify(expr)} produced an out-of-set code ${JSON.stringify(result.code)}`,
      );
    }
  }
});

test("parseCron never throws, whatever the string", () => {
  const alphabet = ["*", "0", "1", "-", "/", ",", "?", "L", "@", " ", "'", '"', "\n", "JAN", "SUN", "9", "\t", "99"];
  let probe = 7;
  for (let round = 0; round < 2_000; round += 1) {
    let expr = "";
    const length = 1 + (round % 7);
    for (let i = 0; i < length; i += 1) {
      probe ^= probe << 13;
      probe ^= probe >>> 17;
      probe ^= probe << 5;
      expr += alphabet[Math.abs(probe) % alphabet.length];
    }
    const result = parseCron(expr) as { ok: boolean; code?: string };
    assert.equal(typeof result, "object", `must return a result for ${JSON.stringify(expr)}`);
    assert.equal(typeof result.ok, "boolean", `result must be discriminated for ${JSON.stringify(expr)}`);
    if (!result.ok) {
      assert.ok(
        (CRON_ERROR_CODES as readonly string[]).includes(result.code as string),
        `bad code for ${JSON.stringify(expr)}`,
      );
    }
  }
});

// --- composition: structure → message keys, in both locales ------------------

/**
 * `renderLines` is the real composer; only the translate function is faked here,
 * reading the live catalogs, so a phrase that exists in one locale fails the test.
 */
function fakeTranslate(catalog: Record<string, any>, expr: string, locale: string) {
  return (key: string, values?: Record<string, string | number>): string => {
    const template = key
      .split(".")
      .reduce<any>((acc, part) => (acc === undefined ? undefined : acc[part]), catalog);
    assert.equal(typeof template, "string", `${locale}: message key ${key} must exist (${expr})`);
    let text = template as string;
    for (const [name, value] of Object.entries(values ?? {})) {
      text = text.split(`{${name}}`).join(String(value));
    }
    assert.ok(!/[{}]/.test(text), `${locale}: unresolved placeholder in ${key} → ${JSON.stringify(text)}`);
    return text;
  };
}

function render(locale: "en" | "es", expr: string): string {
  const catalog = locale === "en" ? CRON_EN : CRON_ES;
  const parsed = parseCron(expr);
  const lines = parsed.ok ? describeCron(parsed) : [describeError(parsed)];
  assert.ok(lines.length > 0, `${locale}: ${expr} produced no lines`);
  return renderLines(lines, fakeTranslate(catalog, expr, locale));
}

test("the composed explanation never echoes an unparsed token", () => {
  const corpus = [
    "*/5 * * * *",
    "0 0 1-5 * *",
    "0,30 * * * *",
    "0-30/5 * * * *",
    "0 0 * JAN *",
    "0 0 * * 7",
    "0 30 * * * *",
    "30 */2 * * * 1-5",
    "0 0 * * MON-FRI",
  ];
  const echoed = ["*/5", "1-5", "0,30", "0-30/5", "JAN", "MON-FRI", "*/2"];
  for (const locale of ["en", "es"] as const) {
    for (const expr of corpus) {
      const text = render(locale, expr);
      for (const token of echoed) {
        assert.ok(!text.includes(token), `${locale}: ${expr} echoed ${token} into ${JSON.stringify(text)}`);
      }
      for (const namespace of ["labels.", "phrases.", "errors.", "units.", "exampleDescs."]) {
        assert.ok(!text.includes(namespace), `${locale}: raw message key leaked: ${JSON.stringify(text)}`);
      }
    }
  }
});

test("month and weekday values render through the existing name tables", () => {
  assert.ok(render("en", "0 0 * JAN *").includes(MONTH_NAMES[1]));
  assert.ok(!render("en", "0 0 * JAN *").includes("JAN"));
  const sunday = render("en", "0 0 * * 7");
  assert.ok(sunday.includes(WEEKDAY_NAMES[0]), sunday);
  assert.ok(!/\b7\b/.test(sunday), `the raw 7 must not survive: ${sunday}`);
  assert.ok(render("es", "0 0 * * MON-FRI").includes(WEEKDAY_NAMES[1]));
  assert.ok(render("es", "0 0 1-5 * *").includes("1"));
});

test("the seconds field is explained when present", () => {
  const text = render("en", "30 */2 * * * 1-5");
  assert.ok(text.includes(CRON_EN.labels.seconds), text);
  assert.ok(render("es", "30 */2 * * * 1-5").includes(CRON_ES.labels.seconds));
  assert.ok(!render("en", "30 */2 * * * 1-5").includes("30 */2"));
});

test("every error code has a localized message", () => {
  const exprs: Record<string, string> = {
    "invalid-field-count": "0 0 * *",
    "invalid-syntax": "? * * * *",
    "value-out-of-range": "75 * * * *",
    "invalid-range-order": "0 0 * * 5-1",
    "invalid-step": "*/0 * * * *",
  };
  for (const [code, expr] of Object.entries(exprs)) {
    assert.equal(failure(expr).code, code, expr);
    for (const locale of ["en", "es"] as const) {
      const text = render(locale, expr);
      assert.ok(text.length > 5, `${locale}: ${code} rendered ${JSON.stringify(text)}`);
      assert.ok(!text.includes("*"), `${locale}: ${code} must not echo the raw expression: ${text}`);
    }
  }
});

test("invalid input shows a localized message, not the raw input", () => {
  for (const expr of ["not a cron", "0 0 * *", "@daily", "gibberish"]) {
    for (const locale of ["en", "es"] as const) {
      const text = render(locale, expr);
      assert.ok(text.length > 5, `${locale}: ${expr} must still render a message`);
      assert.ok(!text.toLowerCase().includes("gibberish"), `${locale}: raw input echoed: ${text}`);
      assert.ok(!text.toLowerCase().includes("not a cron"), `${locale}: raw input echoed: ${text}`);
    }
  }
});

test("existing example wording does not regress", () => {
  const midnight = render("en", "0 0 * * *");
  assert.ok(midnight.includes(CRON_EN.labels.atMidnight), midnight);
  assert.ok(midnight.includes(CRON_EN.labels.everyDay), midnight);
  assert.ok(midnight.includes(CRON_EN.labels.everyMonth), midnight);
  assert.ok(render("en", "0 * * * *").includes(CRON_EN.labels.everyHour));
  assert.ok(render("en", "* * * * *").includes(CRON_EN.labels.everyMinute));
  assert.ok(render("es", "0 0 * * *").includes(CRON_ES.labels.atMidnight));
  assert.ok(render("es", "* * * * *").includes(CRON_ES.labels.everyMinute));
  assert.ok(render("en", "0 9 * * 1-5").includes(CRON_EN.labels.minute));
  assert.ok(render("en", "0 */6 * * *").includes("6"));
});

test("pinned pre-existing wording is untouched in both catalogs", () => {
  const enLabels = {
    minute: "Minute",
    hour: "Hour",
    day: "Day",
    month: "Month",
    weekday: "Weekday",
    everyMinute: "Every minute",
    everyHour: "Every hour",
    everyDay: "Every day",
    everyMonth: "Every month",
    atMidnight: "At midnight (00:00)",
  };
  const esLabels = {
    minute: "Minuto",
    hour: "Hora",
    day: "Día",
    month: "Mes",
    weekday: "Día de semana",
    everyMinute: "Cada minuto",
    everyHour: "Cada hora",
    everyDay: "Todos los días",
    everyMonth: "Cada mes",
    atMidnight: "A medianoche (00:00)",
  };
  assert.deepEqual(CRON_EN.labels, { ...enLabels, seconds: CRON_EN.labels.seconds });
  assert.deepEqual(CRON_ES.labels, { ...esLabels, seconds: CRON_ES.labels.seconds });
  assert.deepEqual(CRON_EN.exampleDescs, {
    midnight: "Every day at midnight",
    weekday9: "Every weekday at 9 AM",
    every5min: "Every 5 minutes",
    every6h: "Every 6 hours",
  });
  assert.deepEqual(CRON_ES.exampleDescs, {
    midnight: "Todos los días a medianoche",
    weekday9: "Días laborables a las 9 AM",
    every5min: "Cada 5 minutos",
    every6h: "Cada 6 horas",
  });
  assert.equal(CRON_EN.invalid, "Invalid cron format. Expected: minute hour day month weekday");
  assert.equal(CRON_ES.invalid, "Formato cron inválido. Esperado: minuto hora día mes día-semana");
});

test("catalog parity: every key exists in both locales, additions only", () => {
  const flatten = (value: Record<string, any>, prefix = ""): string[] =>
    Object.entries(value).flatMap(([key, nested]) =>
      typeof nested === "object" && nested !== null
        ? flatten(nested, `${prefix}${key}.`)
        : [`${prefix}${key}`],
    );
  const enKeys = flatten(CRON_EN).sort();
  const esKeys = flatten(CRON_ES).sort();
  assert.deepEqual(enKeys, esKeys, "EN and ES cron-parser key sets must match exactly");

  const referenced = new Set<string>();
  for (const source of [read("./CronParserTool.tsx"), read("./describe.ts")]) {
    for (const match of source.matchAll(/"(labels|phrases|errors|units)\.[A-Za-z0-9_.]+"/g)) {
      referenced.add(match[0].slice(1, -1));
    }
    for (const match of source.matchAll(/t\(\s*"([A-Za-z0-9_.]+)"/g)) {
      referenced.add(match[1]);
    }
  }
  const resolve = (catalog: Record<string, any>, key: string) =>
    key.split(".").reduce<any>((acc, part) => (acc === undefined ? undefined : acc[part]), catalog);
  assert.ok(referenced.size >= 12, `expected the audit to collect message keys, got ${referenced.size}`);
  for (const key of [...referenced].sort()) {
    assert.equal(typeof resolve(CRON_EN, key), "string", `EN is missing referenced key ${key}`);
    assert.equal(typeof resolve(CRON_ES, key), "string", `ES is missing referenced key ${key}`);
  }
});

function read(specifier: string): string {
  return readFileSync(fileURLToPath(new URL(specifier, import.meta.url)), "utf8");
}

test("the new key surface is present in both locales", () => {
  for (const catalog of [CRON_EN, CRON_ES]) {
    assert.equal(typeof catalog.labels.seconds, "string");
    for (const unit of ["seconds", "minutes", "hours", "days"]) {
      assert.equal(typeof catalog.units[unit], "string", `units.${unit} missing`);
    }
    for (const phrase of ["everySecond", "value", "range", "list", "step", "boundedStep", "stepFrom", "namedValue"]) {
      assert.equal(typeof catalog.phrases[phrase], "string", `phrases.${phrase} missing`);
    }
    for (const code of CRON_ERROR_CODES) {
      const key = code.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
      assert.equal(typeof catalog.errors[key], "string", `errors.${key} missing`);
    }
  }
  // Unit nouns are the plural forms used by the step phrases, in each language.
  assert.equal(CRON_EN.units.minutes, "minutes");
  assert.equal(CRON_ES.units.minutes, "minutos");
});

test("logic.ts is pure: no imports, no prose, no locale access", () => {
  const source = read("./logic.ts");
  assert.deepEqual(source.match(/^\s*import[\s\S]*?;$/gm) ?? [], [], "logic.ts must import nothing");
  for (const forbidden of [
    "react",
    "next/",
    "next-intl",
    "useTranslation",
    "document",
    "window",
    "require(",
    "messages/",
  ]) {
    assert.ok(!source.includes(forbidden), `logic.ts must not reference ${forbidden}`);
  }
  assert.ok(!/^let\s|^var\s/m.test(source), "logic.ts must hold no module-level mutable state");
  // Structure, not sentences: no rendered phrase may contain a space-separated word pair.
  assert.ok(!/":\s*"[A-Z][a-z]+ [A-Z][a-z]+/.test(source), "logic.ts must not carry prose");
});

test("describe.ts maps structure to keys and holds no sentences", () => {
  const source = read("./describe.ts");
  for (const statement of source.match(/^\s*import[\s\S]*?;$/gm) ?? []) {
    assert.ok(/from\s*"\.\/logic(\.ts)?"/.test(statement), `unexpected import: ${statement}`);
  }
  for (const forbidden of ["react", "next/", "next-intl", "useTranslation", "document", "window", "require("]) {
    assert.ok(!source.includes(forbidden), `describe.ts must not reference ${forbidden}`);
  }
  assert.ok(!/\bt\(/.test(source), "describe.ts must not translate; it returns keys");
  // The name tables are the pre-existing English ones, not new prose.
  assert.deepEqual(MONTH_NAMES.slice(1), [
    "January", "February", "March", "April", "May", "June", "July",
    "August", "September", "October", "November", "December",
  ]);
  assert.deepEqual(WEEKDAY_NAMES, [
    "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
  ]);
});
