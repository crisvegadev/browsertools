import yaml from "js-yaml";

export interface ValidationIssue {
  level: "error" | "warning" | "info";
  message: string;
  path?: string;
}

export interface InterpolationResult {
  interpolated: string;
  missing: string[];
  resolved: Record<string, string>;
}

/** Parse a .env file string into a record. Supports KEY=value, KEY="value", KEY='value', blank lines, comments. */
export function parseDotenv(src: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const rawLine of src.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const m = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    const key = m[1];
    let value = m[2];
    // Strip trailing inline comment when unquoted
    if (!/^["']/.test(value)) {
      const hash = value.indexOf(" #");
      if (hash >= 0) value = value.slice(0, hash);
      value = value.trim();
    } else if (value.startsWith('"') && value.endsWith('"') && value.length >= 2) {
      value = value.slice(1, -1).replace(/\\n/g, "\n").replace(/\\"/g, '"');
    } else if (value.startsWith("'") && value.endsWith("'") && value.length >= 2) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

/**
 * Split a YAML line into its "code" and "comment" portions. A `#` only
 * starts a comment if it's at the start of the line or preceded by
 * whitespace AND not inside single/double-quoted strings.
 */
function splitYamlComment(line: string): { code: string; comment: string } {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    const prev = i === 0 ? "" : line[i - 1];
    if (c === "'" && !inDouble && prev !== "\\") inSingle = !inSingle;
    else if (c === '"' && !inSingle && prev !== "\\") inDouble = !inDouble;
    else if (c === "#" && !inSingle && !inDouble) {
      if (i === 0 || /\s/.test(prev)) {
        return { code: line.slice(0, i), comment: line.slice(i) };
      }
    }
  }
  return { code: line, comment: "" };
}

/**
 * Interpolate ${VAR}, ${VAR:-default}, ${VAR-default}, ${VAR:?msg}, ${VAR?msg} and $VAR
 * following compose semantics. YAML comments (`#` through end of line) are
 * preserved verbatim and never contribute to the missing-vars set.
 */
export function interpolate(
  source: string,
  env: Record<string, string>,
): InterpolationResult {
  const missing = new Set<string>();
  const resolved: Record<string, string> = {};

  const substitute = (text: string): string => {
    let out = text.replace(/\$\{([^}]+)\}/g, (_, expr: string) => {
      const m = expr.match(/^([A-Za-z_][A-Za-z0-9_]*)(?:(:?[-?=])(.*))?$/);
      if (!m) return `\${${expr}}`;
      const name = m[1];
      const op = m[2];
      const arg = m[3] ?? "";
      const hasValue = Object.prototype.hasOwnProperty.call(env, name) && env[name] !== "";
      const isSet = Object.prototype.hasOwnProperty.call(env, name);
      if (!op) {
        if (!isSet) {
          missing.add(name);
          return "";
        }
        resolved[name] = env[name];
        return env[name];
      }
      if (op === ":-") {
        const v = hasValue ? env[name] : arg;
        resolved[name] = v;
        return v;
      }
      if (op === "-") {
        const v = isSet ? env[name] : arg;
        resolved[name] = v;
        return v;
      }
      if (op === ":?" || op === "?") {
        if ((op === ":?" && !hasValue) || (op === "?" && !isSet)) {
          missing.add(name);
          return "";
        }
        resolved[name] = env[name];
        return env[name];
      }
      return env[name] ?? "";
    });
    out = out.replace(/\$([A-Za-z_][A-Za-z0-9_]*)/g, (_, name: string) => {
      if (Object.prototype.hasOwnProperty.call(env, name)) {
        resolved[name] = env[name];
        return env[name];
      }
      missing.add(name);
      return "";
    });
    return out;
  };

  const lines = source.split(/\r?\n/);
  const processed = lines.map((line) => {
    const { code, comment } = splitYamlComment(line);
    return substitute(code) + comment;
  });

  return { interpolated: processed.join("\n"), missing: [...missing], resolved };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export interface ValidationResult {
  issues: ValidationIssue[];
  parsed: unknown;
  services: string[];
}

/** Structural validation for a docker-compose document. */
export function validateCompose(interpolated: string): ValidationResult {
  const issues: ValidationIssue[] = [];
  let parsed: unknown;
  try {
    parsed = yaml.load(interpolated);
  } catch (e) {
    issues.push({
      level: "error",
      message: e instanceof Error ? e.message : "Invalid YAML",
    });
    return { issues, parsed: null, services: [] };
  }

  if (!isRecord(parsed)) {
    issues.push({ level: "error", message: "Root must be a mapping" });
    return { issues, parsed, services: [] };
  }

  // version is deprecated in recent Compose specs
  if ("version" in parsed) {
    issues.push({
      level: "info",
      path: "version",
      message: "`version` is obsolete in the Compose Specification and is ignored.",
    });
  }

  const services = isRecord(parsed.services) ? parsed.services : undefined;
  if (!services) {
    issues.push({ level: "error", message: "Missing `services` mapping" });
    return { issues, parsed, services: [] };
  }

  const serviceNames = Object.keys(services);
  const serviceNameSet = new Set(serviceNames);
  if (serviceNames.length === 0) {
    issues.push({ level: "warning", message: "`services` is empty" });
  }

  for (const name of serviceNames) {
    const svc = services[name];
    const path = `services.${name}`;
    if (!isRecord(svc)) {
      issues.push({ level: "error", path, message: "Service must be a mapping" });
      continue;
    }
    const hasImage = typeof svc.image === "string";
    const hasBuild = svc.build !== undefined;
    if (!hasImage && !hasBuild) {
      issues.push({
        level: "error",
        path,
        message: "Service needs either `image` or `build`",
      });
    }
    if (hasImage && typeof svc.image === "string" && !svc.image.trim()) {
      issues.push({ level: "error", path: `${path}.image`, message: "Empty image name" });
    }
    // depends_on validation
    if (svc.depends_on !== undefined) {
      const deps = svc.depends_on;
      const depNames: string[] = Array.isArray(deps)
        ? deps.filter((x): x is string => typeof x === "string")
        : isRecord(deps)
          ? Object.keys(deps)
          : [];
      for (const d of depNames) {
        if (!serviceNameSet.has(d)) {
          issues.push({
            level: "error",
            path: `${path}.depends_on`,
            message: `Depends on unknown service \`${d}\``,
          });
        }
      }
    }
    // ports format
    if (Array.isArray(svc.ports)) {
      for (const p of svc.ports) {
        if (typeof p === "string") {
          if (!/^\d+(-\d+)?(:\d+(-\d+)?)?(\/(tcp|udp))?$/.test(p) && !/^[\w.]+:/.test(p)) {
            issues.push({
              level: "warning",
              path: `${path}.ports`,
              message: `Unusual port spec \`${p}\``,
            });
          }
        }
      }
    }
    // env_file must exist as string(s) — warn only
    if (svc.env_file !== undefined) {
      const files = Array.isArray(svc.env_file) ? svc.env_file : [svc.env_file];
      for (const f of files) {
        if (typeof f !== "string") {
          issues.push({
            level: "warning",
            path: `${path}.env_file`,
            message: "Expected string path",
          });
        }
      }
    }
    // restart values
    if (typeof svc.restart === "string") {
      const allowed = new Set(["no", "always", "on-failure", "unless-stopped"]);
      if (!allowed.has(svc.restart)) {
        issues.push({
          level: "warning",
          path: `${path}.restart`,
          message: `restart=\`${svc.restart}\` is not a standard value (${[...allowed].join(", ")})`,
        });
      }
    }
  }

  return { issues, parsed, services: serviceNames };
}

export interface FullAnalysis {
  interpolation: InterpolationResult;
  validation: ValidationResult;
}

export function analyze(composeSrc: string, envSrc: string): FullAnalysis {
  const env = parseDotenv(envSrc);
  const interpolation = interpolate(composeSrc, env);
  const validation = validateCompose(interpolation.interpolated);
  if (interpolation.missing.length > 0) {
    validation.issues.unshift({
      level: "warning",
      message: `Missing env vars (substituted with ""): ${interpolation.missing.join(", ")}`,
    });
  }
  return { interpolation, validation };
}
