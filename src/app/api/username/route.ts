import { NextRequest, NextResponse } from "next/server";
import { usernameSchema, parseBody } from "@/lib/validators";
import { lookupGithub } from "@/lib/providers/github";
import { probeUsername } from "@/lib/providers/username-sites";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "invalid json" }, { status: 400 }); }
  const parsed = parseBody(usernameSchema, (body as { query?: string })?.query);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const [gh, probe] = await Promise.all([
    lookupGithub(parsed.value),
    probeUsername(parsed.value)
  ]);

  return NextResponse.json({
    query: parsed.value,
    github: gh.data,
    githubError: gh.error,
    hits: probe.hits,
    engines: probe.engines,
    checkedAt: new Date().toISOString()
  });
}
