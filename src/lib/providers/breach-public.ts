import { safeJson } from "@/lib/http";
import { env } from "@/lib/env";
import type { BreachHit, BreachResult } from "@/types/osint";

interface LeakCheckResponse {
  success?: boolean;
  found?: number;
  error?: string;
  result?: {
    email?: string;
    fields?: string[];
    sources?: { name?: string; date?: string }[];
  }[];
}

export async function lookupBreachPublic(email: string): Promise<BreachResult> {
  const sources: BreachHit[] = [];

  if (env.LEAKCHECK_API_KEY) {
    const data = await safeJson<LeakCheckResponse>(
      `https://leakcheck.io/api/public?check=${encodeURIComponent(email)}`
    );
    if (data?.success && Array.isArray(data.result)) {
      for (const r of data.result) {
        const srcs = r.sources ?? [];
        for (const s of srcs) {
          sources.push({
            name: s.name ?? "unknown",
            domain: r.email ?? email,
            breachDate: s.date ?? "",
            pwnCount: 0,
            dataClasses: r.fields ?? [],
            description: `From ${s.name ?? "leak"}`,
            source: "leakcheck.io"
          });
        }
        if (srcs.length === 0 && (r.fields?.length ?? 0) > 0) {
          sources.push({
            name: "leakcheck",
            domain: email,
            breachDate: "",
            pwnCount: 0,
            dataClasses: r.fields ?? [],
            description: "leakcheck.io hit without source label",
            source: "leakcheck.io"
          });
        }
      }
    }
  }

  return {
    email,
    sources,
    checkedAt: new Date().toISOString(),
    note: env.LEAKCHECK_API_KEY
      ? "Source: leakcheck.io public API"
      : "No LEAKCHECK_API_KEY configured. Public preview disabled."
  };
}
