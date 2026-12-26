import { safeText } from "@/lib/http";

export interface PwnedPasswordResult {
  found: boolean;
  count: number;
  note: string;
}

export async function checkPasswordPwned(password: string): Promise<PwnedPasswordResult> {
  if (!password) return { found: false, count: 0, note: "empty" };
  const sha = await sha1(password);
  const prefix = sha.slice(0, 5).toUpperCase();
  const suffix = sha.slice(5).toUpperCase();
  const text = await safeText(`https://api.pwnedpasswords.com/range/${prefix}`);
  if (!text) return { found: false, count: 0, note: "unreachable" };
  for (const line of text.split("\n")) {
    const [suf, countStr] = line.trim().split(":");
    if (suf === suffix) {
      return { found: true, count: Number(countStr || 0), note: "k-anonymity" };
    }
  }
  return { found: false, count: 0, note: "k-anonymity" };
}

async function sha1(input: string): Promise<string> {
  const enc = new TextEncoder().encode(input);
  const buf = await crypto.subtle.digest("SHA-1", enc);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
