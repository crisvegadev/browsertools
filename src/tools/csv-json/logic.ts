export function parseCsv(text: string, delim: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let inQuotes = false;
  let line = 1;
  let quoteLine = 1;
  // Per RFC 4180 a quote only opens a quoted field at the start of the field.
  let fieldStart = true;
  // Distinguishes a physically blank line (skipped) from a row whose only cell is empty.
  let rowHasToken = false;
  const pushRow = () => {
    row.push(cur);
    if (rowHasToken) rows.push(row);
    row = [];
    cur = "";
    fieldStart = true;
    rowHasToken = false;
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "\n") line++;
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else {
      if (ch === '"' && fieldStart) {
        inQuotes = true;
        quoteLine = line;
        fieldStart = false;
        rowHasToken = true;
      } else if (ch === delim) {
        row.push(cur);
        cur = "";
        fieldStart = true;
        rowHasToken = true;
      } else if (ch === "\n") {
        pushRow();
      } else if (ch === "\r") {
        // skip
      } else {
        cur += ch;
        fieldStart = false;
        rowHasToken = true;
      }
    }
  }
  if (inQuotes) throw new Error(`Unclosed quote starting on line ${quoteLine}`);
  if (rowHasToken) pushRow();
  return rows;
}

export function detectDelimiter(text: string): string {
  const first = text.split(/\r?\n/, 1)[0] ?? "";
  const options = [",", ";", "\t", "|"];
  let best = ",";
  let bestCount = -1;
  for (const d of options) {
    const count = (first.match(new RegExp(d === "\t" ? "\\t" : `\\${d}`, "g")) ?? []).length;
    if (count > bestCount) {
      best = d;
      bestCount = count;
    }
  }
  return best;
}

/** Renames repeated headers to `name_2`, `name_3`, ... so no column overwrites another. */
function dedupeHeaders(headers: string[]): string[] {
  const seen = new Set<string>();
  return headers.map((h) => {
    let name = h;
    for (let n = 2; seen.has(name); n++) name = `${h}_${n}`;
    seen.add(name);
    return name;
  });
}

export function csvToJson(text: string, delim: string): unknown[] {
  // Only trailing whitespace is dropped so reported line numbers match the input.
  const rows = parseCsv(text.trimEnd(), delim);
  if (rows.length === 0) return [];
  const [rawHeader, ...body] = rows;
  const header = dedupeHeaders(rawHeader);
  return body.map((r, index) => {
    if (r.length > header.length) {
      throw new Error(`Row ${index + 1} has ${r.length} fields but the header has ${header.length}`);
    }
    // fromEntries defines own properties, so a "__proto__" header keeps its value.
    return Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""]));
  });
}

function escapeCsv(val: unknown, delim: string): string {
  const s = val == null ? "" : typeof val === "object" ? JSON.stringify(val) : String(val);
  if (s.includes('"') || s.includes(delim) || s.includes("\n") || s.includes("\r")) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

export function jsonToCsv(data: unknown, delim: string): string {
  if (!Array.isArray(data)) throw new Error("Expected JSON array of objects");
  if (data.length === 0) return "";
  if (Array.isArray(data[0])) {
    // An array of arrays is already tabular: write each inner array as a row.
    return data
      .map((row, i) => {
        if (!Array.isArray(row)) throw new Error(`Row ${i + 1} is not an array`);
        return row.map((cell) => escapeCsv(cell, delim)).join(delim);
      })
      .join("\n");
  }
  data.forEach((row, i) => {
    if (row === null || typeof row !== "object" || Array.isArray(row)) {
      throw new Error(`Row ${i + 1} is not an object`);
    }
  });
  const headers = Array.from(
    data.reduce<Set<string>>((acc, row) => {
      Object.keys(row as object).forEach((k) => acc.add(k));
      return acc;
    }, new Set())
  );
  const lines = [headers.map((h) => escapeCsv(h, delim)).join(delim)];
  for (const row of data) {
    const r = row as Record<string, unknown>;
    lines.push(headers.map((h) => escapeCsv(r[h], delim)).join(delim));
  }
  return lines.join("\n");
}

/** "auto" sniffs the CSV input; JSON input has no delimiter to sniff, so it falls back to a comma. */
export function resolveDelimiter(delim: string, mode: "csv2json" | "json2csv", input: string): string {
  if (delim !== "auto") return delim;
  return mode === "csv2json" ? detectDelimiter(input) : ",";
}
