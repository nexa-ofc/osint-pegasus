import { NextRequest, NextResponse } from "next/server";
import { emailSchema, parseBody, domainSchema } from "@/lib/validators";
import { lookupGravatar } from "@/lib/providers/gravatar";
import { lookupBreachPublic } from "@/lib/providers/breach-public";
import { searchGithubEmailMentions } from "@/lib/providers/github";
import { lookupCrtSh } from "@/lib/providers/crtsh";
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

  const [gravatar, breaches, githubMentions, domainInfo] = await Promise.all([
    lookupGravatar(email),
    lookupBreachPublic(email),
    searchGithubEmailMentions(email),
    domainValid ? buildDomain(domain) : Promise.resolve(null)
  ]);

  return NextResponse.json({
    query: email,
    gravatar,
    breaches,
    githubMentions,
    domain: domainInfo,
    checkedAt: new Date().toISOString()
  });
}

async function buildDomain(domain: string) {
  const [subdomains, whois, ransomwatch, ahmia] = await Promise.all([
    lookupCrtSh(domain),
    lookupWhois(domain),
    lookupRansomwatch(domain),
    lookupAhmia(domain)
  ]);
  return {
    query: domain,
    subdomains,
    whois,
    darkweb: {
      query: domain,
      ransomwatch,
      ahmia,
      checkedAt: new Date().toISOString()
    },
    checkedAt: new Date().toISOString()
  };
}
