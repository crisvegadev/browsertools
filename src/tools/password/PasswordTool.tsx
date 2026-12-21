"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import {
  estimateStrength,
  generatePassphrase,
  generatePassword,
  passphraseEntropyBits,
  passwordEntropyBits,
  strengthFromEntropy,
  type PassphraseOptions,
  type PassphraseSeparator,
  type PwOptions,
} from "./logic";
import { WORDS_COUNT } from "./wordlist";

type Mode = "chars" | "phrase";
type CharPreset = "balanced" | "no-ambiguous" | "legacy-safe" | "passcode";

const STRENGTH_BAR: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-muted",
  1: "bg-danger",
  2: "bg-warning",
  3: "bg-success",
  4: "bg-brand",
};

const STRENGTH_TEXT: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "text-muted-foreground",
  1: "text-danger",
  2: "text-warning",
  3: "text-success",
  4: "text-brand",
};

const SEP_OPTIONS: { value: PassphraseSeparator; label: string }[] = [
  { value: "-", label: "-" },
  { value: "_", label: "_" },
  { value: ".", label: "." },
  { value: " ", label: "␣" },
  { value: "", label: "∅" },
];

function Check({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <label className="group inline-flex cursor-pointer select-none items-center gap-2 font-mono text-[12.5px] text-foreground/90 hover:text-foreground">
      <span
        className={`grid size-4 place-items-center rounded-[4px] border transition-colors ${
          checked
            ? "border-brand bg-brand/20 text-brand"
            : "border-border-strong bg-card/60 text-transparent"
        }`}
        aria-hidden
      >
        {checked ? "✓" : ""}
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only"
      />
      {label}
    </label>
  );
}

export default function PasswordTool() {
  const [mode, setMode] = useState<Mode>("chars");
  const [charPreset, setCharPreset] = useState<CharPreset>("balanced");

  const [opts, setOpts] = useState<PwOptions>({
    length: 24,
    upper: true,
    lower: true,
    digits: true,
    symbols: true,
    excludeAmbiguous: false,
    safeOnly: true,
  });

  const [phraseOpts, setPhraseOpts] = useState<PassphraseOptions>({
    words: 7,
    separator: "-",
    capitalize: false,
    appendDigits: false,
  });

  const [pw, setPw] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (mode === "chars") setPw(generatePassword(opts));
    else setPw(generatePassphrase(phraseOpts));
  }, [mode, opts, phraseOpts, tick]);

  const strength = useMemo(() => {
    if (mode === "phrase") {
      return strengthFromEntropy(passphraseEntropyBits(phraseOpts));
    }
    return estimateStrength(pw);
  }, [mode, phraseOpts, pw]);

  const setOpt = <K extends keyof PwOptions>(k: K, v: PwOptions[K]) =>
    setOpts((o) => ({ ...o, [k]: v }));
  const setPhraseOpt = <K extends keyof PassphraseOptions>(
    k: K,
    v: PassphraseOptions[K],
  ) => setPhraseOpts((o) => ({ ...o, [k]: v }));

  const applyPreset = (preset: CharPreset) => {
    setCharPreset(preset);
    if (preset === "balanced") {
      setOpts({
        length: 24,
        upper: true,
        lower: true,
        digits: true,
        symbols: true,
        excludeAmbiguous: false,
        safeOnly: true,
      });
    } else if (preset === "no-ambiguous") {
      setOpts({
        length: 20,
        upper: true,
        lower: true,
        digits: true,
        symbols: true,
        excludeAmbiguous: true,
        safeOnly: true,
      });
    } else if (preset === "legacy-safe") {
      setOpts({
        length: 16,
        upper: true,
        lower: true,
        digits: true,
        symbols: false,
        excludeAmbiguous: true,
        safeOnly: true,
      });
    } else {
      setOpts({
        length: 12,
        upper: false,
        lower: false,
        digits: true,
        symbols: false,
        excludeAmbiguous: false,
        safeOnly: true,
      });
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Mode switch */}
      <div className="inline-flex self-start rounded-md border border-border bg-card/40 p-0.5 font-mono text-[12px]">
        {(["chars", "phrase"] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-[5px] px-3 py-1 transition-colors ${
              mode === m
                ? "bg-brand/15 text-brand"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {m === "chars" ? "chars" : "passphrase"}
          </button>
        ))}
      </div>

      {/* Output */}
      <div>
        <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
          <span>
            <span className="text-brand">⟩</span>{" "}
            {mode === "chars"
              ? `password · length ${opts.length}`
              : `passphrase · ${phraseOpts.words} words`}
          </span>
          <span className={`font-semibold ${STRENGTH_TEXT[strength.score]}`}>
            {strength.label}
            <span className="ml-2 text-muted-foreground">
              ~{Math.round(
                mode === "phrase"
                  ? passphraseEntropyBits(phraseOpts)
                  : passwordEntropyBits(pw),
              )}{" "}
              bits
            </span>
          </span>
        </div>
        <div className="mt-2 flex items-center gap-2 rounded-md border border-border-strong bg-card/60 p-3">
          <div className="min-w-0 flex-1 break-all font-mono text-[14.5px] leading-relaxed text-foreground">
            {pw || <span className="text-muted-foreground">—</span>}
          </div>
          <button
            type="button"
            onClick={() => setTick((t) => t + 1)}
            className="inline-flex size-8 items-center justify-center rounded-[6px] text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Regenerate"
          >
            <RefreshCw className="size-4" />
          </button>
          <CopyButton value={pw} />
        </div>
        <div className="mt-2 flex gap-1">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={`strength-${i}`}
              className={`h-[3px] flex-1 rounded-full transition-colors ${
                i <= strength.score ? STRENGTH_BAR[strength.score] : "bg-muted"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Options */}
      {mode === "chars" ? (
        <div className="grid gap-5 rounded-md border border-border bg-card/30 p-4 md:grid-cols-2">
          <div className="flex flex-col gap-3">
            <div className="mb-1 flex flex-wrap gap-1">
              {[
                { key: "balanced", label: "balanced" },
                { key: "no-ambiguous", label: "no ambiguous" },
                { key: "legacy-safe", label: "legacy safe" },
                { key: "passcode", label: "passcode" },
              ].map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => applyPreset(p.key as CharPreset)}
                  className={`rounded-[5px] border px-2 py-1 font-mono text-[11px] transition-colors ${
                    charPreset === p.key
                      ? "border-brand bg-brand/10 text-brand"
                      : "border-border-strong bg-card/60 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between font-mono text-[12px]">
              <span className="text-muted-foreground">length</span>
              <span className="tabular-nums text-brand">{opts.length}</span>
            </div>
            <input
              type="range"
              min={8}
              max={64}
              value={opts.length}
              onChange={(e) => setOpt("length", Number(e.target.value))}
              className="w-full accent-[hsl(var(--brand))]"
            />
            <div className="flex justify-between font-mono text-[10px] text-muted-foreground/70">
              <span>8</span>
              <span>64</span>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Check
              checked={opts.upper}
              onChange={(v) => setOpt("upper", v)}
              label="A-Z  uppercase"
            />
            <Check
              checked={opts.lower}
              onChange={(v) => setOpt("lower", v)}
              label="a-z  lowercase"
            />
            <Check
              checked={opts.digits}
              onChange={(v) => setOpt("digits", v)}
              label="0-9  digits"
            />
            <Check
              checked={opts.symbols}
              onChange={(v) => setOpt("symbols", v)}
              label="!@#$%^&*_-+=  symbols"
            />
            <Check
              checked={opts.safeOnly}
              onChange={(v) => setOpt("safeOnly", v)}
              label="safe chars only (no space, quotes, {} [] <> \\ | `)"
            />
            <Check
              checked={opts.excludeAmbiguous}
              onChange={(v) => setOpt("excludeAmbiguous", v)}
              label="exclude ambiguous (I l 1 O 0)"
            />
          </div>
        </div>
      ) : (
        <div className="grid gap-5 rounded-md border border-border bg-card/30 p-4 md:grid-cols-2">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between font-mono text-[12px]">
              <span className="text-muted-foreground">words</span>
              <span className="tabular-nums text-brand">
                {phraseOpts.words}
              </span>
            </div>
            <input
              type="range"
              min={3}
              max={10}
              value={phraseOpts.words}
              onChange={(e) =>
                setPhraseOpt("words", Number(e.target.value))
              }
              className="w-full accent-[hsl(var(--brand))]"
            />
            <div className="flex justify-between font-mono text-[10px] text-muted-foreground/70">
              <span>3</span>
              <span>10</span>
            </div>

            <div className="mt-2 font-mono text-[12px] text-muted-foreground">
              separator
            </div>
            <div className="flex gap-1">
              {SEP_OPTIONS.map((s) => (
                <button
                  key={s.value || "none"}
                  type="button"
                  onClick={() => setPhraseOpt("separator", s.value)}
                  className={`h-8 min-w-8 rounded-[5px] border px-2 font-mono text-[12px] transition-colors ${
                    phraseOpts.separator === s.value
                      ? "border-brand bg-brand/10 text-brand"
                      : "border-border-strong bg-card/60 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Check
              checked={phraseOpts.capitalizeAll ?? false}
              onChange={(v) => setPhraseOpt("capitalizeAll", v)}
              label="Capitalize each word (Title-Case)"
            />
            <Check
              checked={phraseOpts.appendDigits}
              onChange={(v) => setPhraseOpt("appendDigits", v)}
              label="Append 4 random digits"
            />
            <p className="mt-2 font-mono text-[11px] leading-relaxed text-muted-foreground/80">
              Wordlist: {WORDS_COUNT} common words · easier to memorize, harder to
              shoulder-surf. 7+ words recommended for strong entropy.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
