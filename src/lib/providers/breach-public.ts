import { fetchDetailed } from "@/lib/http";
import { env } from "@/lib/env";
import type { BreachHit, BreachResult } from "@/types/osint";

interface CheckLeakedItem {
  name?: string;
  domain?: string;
  breach_date?: string;
  pwn_count?: number;
  data_classes?: string[];
  description?: string;
}

export async function lookupBreachPublic(email: string): Promise<BreachResult> {
  const sources: BreachHit[] = [];
  let error: string | undefined;

  // 1. CheckLeaked public endpoint (tanpa key)
  const clRes = await fetchDetailed("https://api.checkleaked.cc/api/public/breach/email", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ email }),
    timeoutMs: 15000
  });
  if (clRes.ok && clRes.body) {
    try {
      const data = JSON.parse(clRes.body) as { breaches?: CheckLeakedItem[] };
      for (const b of data.breaches ?? []) {
        sources.push({
          name: b.name ?? "unknown",
          domain: b.domain ?? email,
          breachDate: b.breach_date ?? "",
          pwnCount: b.pwn_count ?? 0,
          dataClasses: b.data_classes ?? [],
          description: b.description ?? `sumber: ${b.name ?? "leak"}`,
          source: "checkleaked.cc"
        });
      }
    } catch {
      error = "checkleaked: invalid JSON";
    }
  } else if (clRes.error) {
    error = `checkleaked: ${clRes.error}`;
  }

  // 2. LeakCheck fallback (jika key ada)
  if (sources.length === 0 && env.LEAKCHECK_API_KEY) {
    const lcRes = await fetchDetailed(
      `https://leakcheck.io/api/v2/query/${encodeURIComponent(email)}?type=email`,
      { headers: { "X-API-Key": env.LEAKCHECK_API_KEY }, timeoutMs: 15000 }
    );
    if (lcRes.ok && lcRes.body) {
      try {
        const data = JSON.parse(lcRes.body) as { result?: { sources?: { name?: string; date?: string }[]; fields?: string[] }[] };
        for (const item of data.result ?? []) {
          for (const s of item.sources ?? []) {
            sources.push({
              name: s.name ?? "leak",
              domain: email,
              breachDate: s.date ?? "",
              pwnCount: 0,
              dataClasses: item.fields ?? [],
              description: `sumber: ${s.name ?? "unknown"}`,
              source: "leakcheck.io"
            });
          }
        }
      } catch {
        error = "leakcheck: invalid JSON";
      }
    }
  }

  return {
    email,
    sources,
    checkedAt: new Date().toISOString(),
    note: sources.length > 0
      ? "Sumber: checkleaked.cc + leakcheck.io"
      : "Tidak ada breach terdeteksi dari sumber publik gratis. Isi LEAKCHECK_API_KEY untuk cakupan lebih luas.",
    error
  };
}
