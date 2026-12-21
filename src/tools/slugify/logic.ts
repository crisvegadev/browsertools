export type Sep = "-" | "_" | ".";

// Latin letters that NFKD does not decompose into base letter + accent.
const TRANSLIT: Record<string, string> = {
  ß: "ss", ẞ: "SS", æ: "ae", Æ: "AE", œ: "oe", Œ: "OE", ø: "o", Ø: "O",
  đ: "d", Đ: "D", ð: "d", Ð: "D", ł: "l", Ł: "L", þ: "th", Þ: "TH", ı: "i",
};

const escape = (sep: Sep) => (sep === "-" ? "\\-" : sep === "." ? "\\." : sep);

export function slugify(text: string, sep: Sep, lower: boolean, strict: boolean): string {
  let s = text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[ßẞæÆœŒøØđĐðÐłŁþÞı]/g, (c) => TRANSLIT[c])
    .replace(/['‘’ʼ]/g, "");
  if (lower) s = s.toLowerCase();
  if (strict) {
    s = s.replace(/[^a-zA-Z0-9]+/g, sep);
  } else {
    // Whitespace plus any separator chars touching it become a single separator.
    s = s.replace(/[^a-zA-Z0-9\-_.\s]+/g, "").replace(/[-_.\s]*\s[-_.\s]*/g, sep);
  }
  return s.replace(/^[-_.]+|[-_.]+$/g, "").replace(new RegExp(`${escape(sep)}{2,}`, "g"), sep);
}
