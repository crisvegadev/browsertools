/**
 * Structure → message keys for cron explanations.
 *
 * `parseCron` yields numbers and kinds; the UI needs phrases. This module is the
 * only place that decides *which* message key renders a kind, and it still writes
 * no prose: every rendered string comes from `messages/{en,es}/tools.json`, so a
 * missing translation is a missing key rather than an English leftover. Values may
 * carry a unit key under `unit`; `renderLines` resolves it through the same
 * translate function, so nouns stay in the catalogs too.
 *
 * Month and weekday display names reuse the pre-existing English tables (a known
 * ES-locale debt this change does not widen).
 */
import type { CronErrorCode, CronField, CronFieldResult, CronFailure, CronSuccess } from "./logic";

export interface CronLine {
  /** Field label line, e.g. `labels.minute`; absent for standalone messages. */
  labelKey?: string;
  /** Message key whose template carries the phrase. */
  phraseKey: string;
  /** Placeholders for `phraseKey`. A `unit` value is itself a message key. */
  values: Record<string, string | number>;
}

export const MONTH_NAMES = [
  "", "January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December",
];

export const WEEKDAY_NAMES = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

interface FieldPresentation {
  labelKey: string;
  /** Phrase for `*`. */
  everyKey: string;
  /** Message key holding the plural noun used by step phrases. */
  unitKey: string;
  /** Display table for fields whose values are names rather than counts. */
  names?: readonly string[];
}

const PRESENTATION: Record<CronField, FieldPresentation> = {
  seconds: { labelKey: "labels.seconds", everyKey: "phrases.everySecond", unitKey: "units.seconds" },
  minute: { labelKey: "labels.minute", everyKey: "labels.everyMinute", unitKey: "units.minutes" },
  hour: { labelKey: "labels.hour", everyKey: "labels.everyHour", unitKey: "units.hours" },
  dayOfMonth: { labelKey: "labels.day", everyKey: "labels.everyDay", unitKey: "units.days" },
  month: { labelKey: "labels.month", everyKey: "labels.everyMonth", unitKey: "units.months", names: MONTH_NAMES },
  dayOfWeek: { labelKey: "labels.weekday", everyKey: "labels.everyDay", unitKey: "units.days", names: WEEKDAY_NAMES },
};

const ERROR_KEYS: Record<CronErrorCode, string> = {
  "invalid-field-count": "errors.invalidFieldCount",
  "invalid-syntax": "errors.invalidSyntax",
  "value-out-of-range": "errors.valueOutOfRange",
  "invalid-range-order": "errors.invalidRangeOrder",
  "invalid-step": "errors.invalidStep",
};

/** A single field value as the user should see it: a name where names exist. */
function display(field: CronField, value: number): string {
  const presentation = PRESENTATION[field];
  if (presentation.names !== undefined) {
    const name = presentation.names[value];
    if (typeof name === "string" && name.length > 0) return name;
  }
  return String(value);
}

function describeOne(field: CronField, result: CronFieldResult): CronLine {
  const presentation = PRESENTATION[field];
  const labelKey = presentation.labelKey;

  switch (result.kind) {
    case "every":
      return { labelKey, phraseKey: presentation.everyKey, values: {} };

    case "value": {
      const value = result.values[0];
      // Keep the wording the existing `atMidnight` label promises for `0 0 * * *`.
      if (field === "hour" && value === 0) {
        return { labelKey, phraseKey: "labels.atMidnight", values: {} };
      }
      if (presentation.names !== undefined) {
        return { labelKey, phraseKey: "phrases.namedValue", values: { name: display(field, value) } };
      }
      return { labelKey, phraseKey: "phrases.value", values: { n: value } };
    }

    case "range":
      return {
        labelKey,
        phraseKey: "phrases.range",
        values: {
          from: display(field, result.lower ?? result.values[0]),
          to: display(field, result.upper ?? result.values[1]),
        },
      };

    case "step": {
      const interval = result.interval ?? 1;
      const from = display(field, result.lower ?? result.values[0]);
      const to = display(field, result.upper ?? result.values[1]);
      // `*/n` keeps the whole field, so its span is not worth repeating.
      if (result.tokens[0] === "*") {
        return { labelKey, phraseKey: "phrases.step", values: { interval, unit: presentation.unitKey } };
      }
      if (result.tokens.length === 3) {
        return { labelKey, phraseKey: "phrases.boundedStep", values: { interval, unit: presentation.unitKey, from, to } };
      }
      return { labelKey, phraseKey: "phrases.stepFrom", values: { interval, unit: presentation.unitKey, from } };
    }

    case "list": {
      const entries = result.entries ?? [];
      const everyValue = entries.every((entry) => entry.kind === "value");
      if (everyValue && entries.length > 0) {
        return {
          labelKey,
          phraseKey: "phrases.list",
          values: { values: entries.map((entry) => display(field, entry.values[0])).join(", ") },
        };
      }
      // Mixed shapes inside one list get one labelled line each; a nested sentence
      // would need prose this module is not allowed to own.
      const lines = entries.map((entry) => describeOne(field, entry));
      return lines[0] ?? { labelKey, phraseKey: presentation.everyKey, values: {} };
    }
  }
}

/** One labelled line per field; a mixed list contributes one line per member. */
export function describeCron(parsed: CronSuccess): CronLine[] {
  const ordered: Array<[CronField, CronFieldResult | undefined]> = [
    ["seconds", parsed.seconds],
    ["minute", parsed.fields.minute],
    ["hour", parsed.fields.hour],
    ["dayOfMonth", parsed.fields.dayOfMonth],
    ["month", parsed.fields.month],
    ["dayOfWeek", parsed.fields.dayOfWeek],
  ];

  const lines: CronLine[] = [];
  for (const [field, result] of ordered) {
    if (result === undefined) continue;
    if (result.kind === "list" && result.entries?.some((entry) => entry.kind !== "value")) {
      lines.push(...(result.entries ?? []).map((entry) => describeOne(field, entry)));
      continue;
    }
    lines.push(describeOne(field, result));
  }
  return lines;
}

export function describeError(failure: CronFailure): CronLine {
  return { phraseKey: ERROR_KEYS[failure.code] ?? "invalid", values: {} };
}

type Translate = (key: string, values?: Record<string, string | number>) => string;

/** Join label + phrase for each line, resolving `unit` nouns through `translate`. */
export function renderLines(lines: readonly CronLine[], translate: Translate): string {
  return lines
    .map((line) => {
      const values: Record<string, string | number> = {};
      for (const [name, value] of Object.entries(line.values)) {
        values[name] = name === "unit" ? translate(String(value)) : value;
      }
      const phrase = translate(line.phraseKey, values);
      return line.labelKey === undefined ? phrase : `${translate(line.labelKey)}: ${phrase}`;
    })
    .join("\n");
}
