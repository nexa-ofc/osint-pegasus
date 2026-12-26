import { safeJson } from "@/lib/http";
import type { GravatarResult } from "@/types/osint";

function md5(s: string): string {
  function L(k: number, d: number) { return (k << d) | (k >>> (32 - d)); }
  function K(G: number, k: number) {
    let I: number, d: number, F: number, H: number, l: number;
    F = (G & 2147483648); H = (k & 2147483648);
    l = (G & 1073741824); d = (k & 1073741824);
    I = (G & 1073741823) + (k & 1073741823);
    if (I & 2147483648) return (I ^ 2147483648 ^ F ^ H ^ l);
    if (I & 1073741824) return (I ^ 1073741824 ^ F ^ H ^ l);
    return (I ^ F ^ H ^ l);
  }
  let x: number[] = [];
  const S = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
             5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
             4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
             6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
  const Kc = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0);
  const input = unescape(encodeURIComponent(s));
  const len = input.length;
  for (let i = 0; i < len; i++) x[i >> 2] |= (input.charCodeAt(i) & 0xff) << ((i % 4) * 8);
  x[len >> 2] |= 0x80 << ((len % 4) * 8);
  x[((len + 8) >> 6) * 16 + 14] = len * 8;
  let a = 1732584193, b = -271733879, c = -1732584194, d = 271733878;
  for (let i = 0; i < x.length; i += 16) {
    const oa = a, ob = b, oc = c, od = d;
    for (let j = 0; j < 64; j++) {
      let F = 0, g = 0;
      if (j < 16) { F = (b & c) | (~b & d); g = j; }
      else if (j < 32) { F = (d & b) | (~d & c); g = (5 * j + 1) % 16; }
      else if (j < 48) { F = b ^ c ^ d; g = (3 * j + 5) % 16; }
      else { F = c ^ (b | ~d); g = (7 * j) % 16; }
      const tmp = d;
      d = c; c = b;
      b = K(L(a + F + Kc[j] + (x[i + g] | 0), S[j]), b);
      a = tmp;
    }
    a = K(a, oa); b = K(b, ob); c = K(c, oc); d = K(d, od);
  }
  const out = [a, b, c, d];
  let hex = "";
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++)
      hex += ((out[i] >> (j * 8)) & 0xff).toString(16).padStart(2, "0");
  return hex;
}

interface RawGravatar {
  entry?: {
    displayName?: string;
    profileUrl?: string;
    accounts?: { shortname?: string; url?: string }[];
  }[];
}

export async function lookupGravatar(email: string): Promise<GravatarResult> {
  const hash = md5(email.trim().toLowerCase());
  const avatarUrl = `https://www.gravatar.com/avatar/${hash}?s=200&d=404`;
  const data = await safeJson<RawGravatar>(`https://www.gravatar.com/${hash}.json`);
  const entry = data?.entry?.[0];
  return {
    exists: Boolean(entry),
    displayName: entry?.displayName ?? null,
    profileUrl: entry?.profileUrl ?? null,
    avatarUrl,
    accounts: (entry?.accounts ?? [])
      .filter((a) => Boolean(a.shortname && a.url))
      .map((a) => ({ shortname: a.shortname as string, url: a.url as string }))
  };
}
