import { NextRequest, NextResponse } from "next/server";
import { lookupAhmia } from "@/lib/providers/ahmia";
import { lookupRansomwatch } from "@/lib/providers/ransomwatch";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: { query?: string };
  try { body = (await req.json()) as { query?: string }; }
  catch { return NextResponse.json({ error: "invalid json" }, { status: 400 }); }
  const q = (body.query ?? "").trim();
  if (q.length < 2) return NextResponse.json({ error: "query too short" }, { status: 400 });

  const [ahmia, ransomwatch] = await Promise.all([
    lookupAhmia(q),
    lookupRansomwatch(q)
  ]);
  return NextResponse.json({
    query: q,
    ransomwatch,
    ahmia,
    checkedAt: new Date().toISOString()
  });
}
