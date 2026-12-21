export interface CidrInfo {
  cidr: string;
  ip: string;
  prefix: number;
  mask: string;
  wildcard: string;
  network: string;
  broadcast: string;
  firstHost: string;
  lastHost: string;
  totalHosts: number;
  usableHosts: number;
  binaryMask: string;
}

function parseIp(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let n = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null;
    const v = Number(p);
    if (v < 0 || v > 255) return null;
    n = (n * 256 + v) >>> 0;
  }
  return n >>> 0;
}

function ipToStr(n: number): string {
  return [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff].join(".");
}

function toBinaryMask(prefix: number): string {
  const full = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  return [24, 16, 8, 0]
    .map((s) => ((full >>> s) & 0xff).toString(2).padStart(8, "0"))
    .join(".");
}

export function parseCidr(input: string): CidrInfo | null {
  const clean = input.trim();
  const m = clean.match(/^(\d{1,3}(?:\.\d{1,3}){3})(?:\/(\d{1,2}))?$/);
  if (!m) return null;
  const ipStr = m[1];
  const prefix = m[2] === undefined ? 32 : Number(m[2]);
  if (prefix < 0 || prefix > 32) return null;
  const ip = parseIp(ipStr);
  if (ip === null) return null;

  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const wildcard = (~mask) >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const total = prefix === 32 ? 1 : 2 ** (32 - prefix);
  const usable = prefix >= 31 ? total : total - 2;
  const first = usable > 0 && prefix < 31 ? (network + 1) >>> 0 : network;
  const last = usable > 0 && prefix < 31 ? (broadcast - 1) >>> 0 : broadcast;

  return {
    cidr: `${ipToStr(ip)}/${prefix}`,
    ip: ipToStr(ip),
    prefix,
    mask: ipToStr(mask),
    wildcard: ipToStr(wildcard),
    network: ipToStr(network),
    broadcast: ipToStr(broadcast),
    firstHost: ipToStr(first),
    lastHost: ipToStr(last),
    totalHosts: total,
    usableHosts: usable,
    binaryMask: toBinaryMask(prefix),
  };
}
