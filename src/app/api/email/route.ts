import { NextRequest, NextResponse } from "next/server";
import { emailSchema, parseBody, domainSchema } from "@/lib/validators";
import { lookupGravatar } from "@/lib/providers/gravatar";
import { lookupBreachPublic } from "@/lib/providers/breach-public";
import { holeheEmail } from "@/lib/providers/holehe";
import { searchGithubEmailMentions } from "@/lib/providers/github";
import { lookupSubdomains } from "@/lib/providers/crtsh";
import { lookupWhois } from "@/lib/providers/whois";
import { lookupRansomwatch } from "@/lib/providers/ransomwatch";
import { lookupAhmia } from "@/lib/providers/ahmia";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "invalid json" }, { status: 400 }); }
  const parsed = parseBody(emailSchema, (body as { query?: string })?.query);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const email = parsed.value;
  const domain = email.split("@")[1] ?? "";
  const domainValid = domainSchema.safeParse(domain).success;

  const [gravatar, breaches, holehe, ghMentions, domainInfo] = await Promise.all([
    lookupGravatar(email),
    lookupBreachPublic(email),
    holeheEmail(email),
    searchGithubEmailMentions(email),
    domainValid ? buildDomain(domain) : Promise.resolve(null)
  ]);

  return NextResponse.json({
    query: email,
    gravatar,
    holehe: holehe.hits,
    holeheError: holehe.error,
    breaches,
    githubMentions: ghMentions.data,
    githubError: ghMentions.error,
    domain: domainInfo,
    checkedAt: new Date().toISOString()
  });
}

async function buildDomain(domain: string) {
  const [subResult, whois, ransomwatch, ahmia] = await Promise.all([
    lookupSubdomains(domain),
    lookupWhois(domain),
    lookupRansomwatch(domain),
    lookupAhmia(domain)
  ]);
  return {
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
  };
}
