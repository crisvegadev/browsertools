"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { convert, UNITS, type Category } from "./logic";

export function UnitConverterTool() {
  const t = useTranslations("tools.unit-converter");
  const [category, setCategory] = useState<Category>("length");
  const [value, setValue] = useState("1");
  const [fromUnit, setFromUnit] = useState("m");
  const [toUnit, setToUnit] = useState("ft");

  const result = convert(category, value, fromUnit, toUnit);
  const output = result?.ok ? result.value : "";
  const unitKeys = Object.keys(UNITS[category]) as (keyof typeof UNITS[Category])[];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="block text-sm font-medium text-foreground">
          {t("category")}
        </label>
        <select
          value={category}
          onChange={(e) => {
            const next = e.target.value as Category;
            setCategory(next);
            const units = Object.keys(UNITS[next]);
            setFromUnit(units[0]);
            setToUnit(units[1] || units[0]);
          }}
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground focus-ring"
        >
          {(Object.keys(UNITS) as Category[]).map((key) => (
            <option key={key} value={key}>
              {t(`categories.${key}`)}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">{t("from")}</label>
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground focus-ring"
          />
          <select
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground focus-ring"
          >
            {unitKeys.map((key) => (
              <option key={key} value={key}>{t(`units.${key}`)}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">{t("to")}</label>
          <input
            type="text"
            value={output}
            readOnly
            aria-invalid={result?.ok === false}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground focus-ring"
          />
          {result?.ok === false && (
            <p role="alert" className="text-xs text-danger">
              {t(`errors.${result.error}`)}
            </p>
          )}
          <select
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground focus-ring"
          >
            {unitKeys.map((key) => (
              <option key={key} value={key}>{t(`units.${key}`)}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

export default UnitConverterTool;
