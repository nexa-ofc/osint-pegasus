import { safeJson } from "@/lib/http";
import { env } from "@/lib/env";

interface CrtshCert {
  name_value: string;
}

export interface SubdomainResult {
  subdomains: string[];
  sources: { source: string; count: number; error: string | null }[];
}

export async function lookupSubdomains(domain: string): Promise<SubdomainResult> {
  const all = new Set<string>();
  const sources: { source: string; count: number; error: string | null }[] = [];

  // 1. crt.sh
  try {
    const data = await safeJson<CrtshCert[]>(
      `https://crt.sh/?q=%25.${encodeURIComponent(domain)}&output=json`,
      { timeoutMs: 20000 }
    );
    if (data) {
      let count = 0;
      for (const c of data) {
        for (const n of (c.name_value || "").split("\n")) {
          const clean = n.trim().toLowerCase().replace(/^\*\./, "");
          if (clean && (clean === domain || clean.endsWith("." + domain))) {
            if (!all.has(clean)) { all.add(clean); count++; }
          }
        }
      }
      sources.push({ source: "crt.sh", count, error: null });
    } else {
      sources.push({ source: "crt.sh", count: 0, error: "unreachable" });
    }
  } catch (err) {
    sources.push({ source: "crt.sh", count: 0, error: err instanceof Error ? err.message : "failed" });
  }

  // 2. Cert Spotter
  try {
    const csHeaders: Record<string, string> = { Accept: "application/json" };
    if (env.CERTSPOTTER_API_KEY) csHeaders["Authorization"] = `Bearer ${env.CERTSPOTTER_API_KEY}`;
    const data = await safeJson<{ dns_names?: string[] }[]>(
      `https://api.certspotter.com/v1/issuances?domain=${encodeURIComponent(domain)}&include_subdomains=true&expand=dns_names`,
      { headers: csHeaders, timeoutMs: 15000 }
    );
    if (data) {
      let count = 0;
      for (const cert of data) {
        for (const name of cert.dns_names ?? []) {
          const clean = name.trim().toLowerCase().replace(/^\*\./, "");
          if (clean && (clean === domain || clean.endsWith("." + domain))) {
            if (!all.has(clean)) { all.add(clean); count++; }
          }
        }
      }
      sources.push({ source: "certspotter", count, error: null });
    } else {
      sources.push({ source: "certspotter", count: 0, error: "unreachable/rate-limited" });
    }
  } catch (err) {
    sources.push({ source: "certspotter", count: 0, error: err instanceof Error ? err.message : "failed" });
  }

  // 3. AlienVault OTX
  try {
    const data = await safeJson<{ passive_dns?: { hostname?: string }[] }>(
      `https://otx.alienvault.com/api/v1/indicators/domain/${encodeURIComponent(domain)}/passive_dns`,
      { timeoutMs: 15000 }
    );
    if (data?.passive_dns) {
      let count = 0;
      for (const entry of data.passive_dns) {
        const clean = (entry.hostname ?? "").trim().toLowerCase();
        if (clean && (clean === domain || clean.endsWith("." + domain))) {
          if (!all.has(clean)) { all.add(clean); count++; }
        }
      }
      sources.push({ source: "alienvault-otx", count, error: null });
    } else {
      sources.push({ source: "alienvault-otx", count: 0, error: "unreachable" });
    }
  } catch (err) {
    sources.push({ source: "alienvault-otx", count: 0, error: err instanceof Error ? err.message : "failed" });
  }

  // 4. Shodan CT mirror (ctl.shodan.io — keyless, tidak konsumsi kredit)
  try {
    const data = await safeJson<string[]>(
      `https://ctl.shodan.io/hostnames?domain=${encodeURIComponent(domain)}`,
      { timeoutMs: 15000 }
    );
    if (Array.isArray(data)) {
      let count = 0;
      for (const name of data) {
        const clean = name.trim().toLowerCase();
        if (clean && (clean === domain || clean.endsWith("." + domain))) {
          if (!all.has(clean)) { all.add(clean); count++; }
        }
      }
      sources.push({ source: "shodan-ct", count, error: null });
    } else {
      sources.push({ source: "shodan-ct", count: 0, error: "unreachable" });
    }
  } catch (err) {
    sources.push({ source: "shodan-ct", count: 0, error: err instanceof Error ? err.message : "failed" });
  }

  return {
    subdomains: Array.from(all).sort(),
    sources
  };
}
