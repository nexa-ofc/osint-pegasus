import { safeJson } from "@/lib/http";
import type { ProviderError, WhoisInfo } from "@/types/osint";

interface RdapEntity {
  roles?: string[];
  vcardArray?: [string, [string, string, string, string[]][]];
}
interface RdapResponse {
  entities?: RdapEntity[];
  events?: { eventAction?: string; eventDate?: string }[];
  nameservers?: { ldhName?: string }[];
  status?: string[];
}

function vcardField(entity: RdapEntity, field: string): string | null {
  const arr = entity.vcardArray?.[1];
  if (!Array.isArray(arr)) return null;
  for (const item of arr) {
    if (Array.isArray(item) && item[0] === field && Array.isArray(item[3])) {
      const v = item[3][0];
      return typeof v === "string" ? v : null;
    }
  }
  return null;
}

function rdapEvent(events: RdapResponse["events"], action: string): string | null {
  if (!events) return null;
  const e = events.find((x) => (x.eventAction ?? "").toLowerCase() === action);
  return e?.eventDate ?? null;
}

export async function lookupWhois(
  domain: string
): Promise<{ data: WhoisInfo | null; error: ProviderError | null }> {
  const rdap = await safeJson<RdapResponse>(
    `https://rdap.org/domain/${encodeURIComponent(domain)}`,
    { headers: { Accept: "application/rdap+json" } }
  );
  if (rdap) {
    const registrarEntity = rdap.entities?.find((e) => e.roles?.includes("registrar"));
    const registrant = rdap.entities?.find((e) => e.roles?.includes("registrant"));
    return {
      data: {
        registrar: registrarEntity ? vcardField(registrarEntity, "fn") : null,
        createdDate: rdapEvent(rdap.events, "registration"),
        expiresDate: rdapEvent(rdap.events, "expiration"),
        updatedDate: rdapEvent(rdap.events, "last changed"),
        nameServers: (rdap.nameservers ?? []).map((n) => n.ldhName ?? "").filter((s) => s.length > 0),
        statuses: rdap.status ?? [],
        registrantOrg: registrant ? vcardField(registrant, "fn") : null,
        country: registrant ? vcardField(registrant, "adr") : null,
        source: "rdap.org"
      },
      error: null
    };
  }

  const wj = await safeJson<{
    registrar?: { name?: string };
    created?: string;
    expires?: string;
    updated?: string;
    nameServers?: string[];
    status?: string[];
    registrant?: { organization?: string; country?: string };
  }>(`https://whoisjson.com/api/v1/whois?domain=${encodeURIComponent(domain)}`);
  if (wj) {
    return {
      data: {
        registrar: wj.registrar?.name ?? null,
        createdDate: wj.created ?? null,
        expiresDate: wj.expires ?? null,
        updatedDate: wj.updated ?? null,
        nameServers: wj.nameServers ?? [],
        statuses: wj.status ?? [],
        registrantOrg: wj.registrant?.organization ?? null,
        country: wj.registrant?.country ?? null,
        source: "whoisjson"
      },
      error: null
    };
  }

  return {
    data: null,
    error: {
      source: "whois",
      reason: "RDAP + whoisjson both failed",
      hint: "Coba domain lain atau tunggu 1 menit — RDAP rate limit per TLD."
    }
  };
}
