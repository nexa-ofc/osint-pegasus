import { safeText } from "@/lib/http";
import type { AhmiaHit } from "@/types/osint";

export async function lookupAhmia(query: string): Promise<AhmiaHit[]> {
  const html = await safeText(`https://ahmia.fi/search/?q=${encodeURIComponent(query)}`, { timeoutMs: 15000 });
  if (!html) return [];
  const hits: AhmiaHit[] = [];
  const re = /<li[^>]*class="result"[^>]*>([\s\S]*?)<\/li>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) && hits.length < 20) {
    const block = m[1];
    const titleM = /<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i.exec(block);
    const descM = /<p[^>]*>([\s\S]*?)<\/p>/i.exec(block);
    if (!titleM) continue;
    hits.push({
      title: strip(titleM[2]),
      url: titleM[1],
      description: descM ? strip(descM[1]) : "",
      domain: extractOnion(titleM[1])
    });
  }
  return hits;
}

function strip(s: string): string {
  return s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

function extractOnion(url: string): string {
  const m = /([a-z2-7]{16,56}\.onion)/i.exec(url);
  return m ? m[1] : "";
}
