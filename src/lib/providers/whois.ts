import { safeJson } from "@/lib/http";
import type { WhoisInfo } from "@/types/osint";

interface WhoisJson {
  registrar?: { name?: string };
  created?: string;
  expires?: string;
  updated?: string;
  nameServers?: string[];
  status?: string[];
  registrant?: { organization?: string; country?: string };
}

export async function lookupWhois(domain: string): Promise<WhoisInfo | null> {
  const data = await safeJson<WhoisJson>(
    `https://whoisjson.com/api/v1/whois?domain=${encodeURIComponent(domain)}`
  );
  if (!data) return null;
  return {
    registrar: data.registrar?.name ?? null,
    createdDate: data.created ?? null,
    expiresDate: data.expires ?? null,
    updatedDate: data.updated ?? null,
    nameServers: data.nameServers ?? [],
    statuses: data.status ?? [],
    registrantOrg: data.registrant?.organization ?? null,
    country: data.registrant?.country ?? null
  };
}
