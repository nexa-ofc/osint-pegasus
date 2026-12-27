import { NextRequest, NextResponse } from "next/server";
import { domainSchema, parseBody } from "@/lib/validators";
import { lookupSubdomains } from "@/lib/providers/crtsh";
import { lookupWhois } from "@/lib/providers/whois";
import { lookupRansomwatch } from "@/lib/providers/ransomwatch";
import { lookupAhmia } from "@/lib/providers/ahmia";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "invalid json" }, { status: 400 }); }
  const parsed = parseBody(domainSchema, (body as { query?: string })?.query);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const domain = parsed.value;
  const [subResult, whois, ransomwatch, ahmia] = await Promise.all([
    lookupSubdomains(domain),
    lookupWhois(domain),
    lookupRansomwatch(domain),
    lookupAhmia(domain)
  ]);

  return NextResponse.json({
    query: domain,
    subdomains: subResult.subdomains,
    subdomainSources: subResult.sources,
    whois: whois.data,
    whoisError: whois.error,
    darkweb: {
      query: domain,
      ransomwatch,
      ahmia,
      checkedAt: new Date().toISOString()
    },
    checkedAt: new Date().toISOString()
  });
}
