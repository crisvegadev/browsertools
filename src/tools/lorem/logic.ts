const WORDS = (
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor " +
  "incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis " +
  "nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat " +
  "duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore " +
  "eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt " +
  "in culpa qui officia deserunt mollit anim id est laborum"
).split(" ");

export type LoremUnit = "words" | "sentences" | "paragraphs";

function pick(n: number): string {
  const out: string[] = [];
  for (let i = 0; i < n; i++) out.push(WORDS[Math.floor(Math.random() * WORDS.length)]);
  return out.join(" ");
}

function sentence(): string {
  const n = 6 + Math.floor(Math.random() * 10);
  const s = pick(n);
  return s.charAt(0).toUpperCase() + s.slice(1) + ".";
}

function paragraph(): string {
  const n = 3 + Math.floor(Math.random() * 4);
  return Array.from({ length: n }, sentence).join(" ");
}

export function generateLorem(unit: LoremUnit, count: number, startWithLorem: boolean): string {
  const c = Math.max(1, Math.min(count, 500));
  if (unit === "words") {
    const base = pick(c);
    return startWithLorem ? "lorem ipsum " + base.split(" ").slice(2).join(" ") : base;
  }
  if (unit === "sentences") {
    const arr = Array.from({ length: c }, sentence);
    if (startWithLorem) arr[0] = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";
    return arr.join(" ");
  }
  const arr = Array.from({ length: c }, paragraph);
  if (startWithLorem) {
    arr[0] =
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. " +
      arr[0];
  }
  return arr.join("\n\n");
}
