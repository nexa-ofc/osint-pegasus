import { safeJson } from "@/lib/http";

interface RawCert {
  name_value: string;
}

export async function lookupCrtSh(domain: string): Promise<string[]> {
  const data = await safeJson<RawCert[]>(
    `https://crt.sh/?q=%25.${encodeURIComponent(domain)}&output=json`,
    { timeoutMs: 20000 }
  );
  if (!data) return [];
  const set = new Set<string>();
  for (const c of data) {
    for (const n of (c.name_value || "").split("\n")) {
      const clean = n.trim().toLowerCase().replace(/^\*\./, "");
      if (clean && (clean === domain || clean.endsWith("." + domain))) set.add(clean);
    }
  }
  return Array.from(set).sort();
}
