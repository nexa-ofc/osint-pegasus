import { fetchDetailed } from "@/lib/http";
import type { AhmiaHit } from "@/types/osint";

function strip(s: string): string {
  return s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'");
}

export async function lookupAhmia(query: string): Promise<AhmiaHit[]> {
  const res = await fetchDetailed(
    `https://ahmia.fi/search/?q=${encodeURIComponent(query)}`,
    { timeoutMs: 18000 }
  );
  if (!res.ok || !res.body) return [];
  const html = res.body;
  const hits: AhmiaHit[] = [];

  const blocks = html.split(/<li[^>]*class="[^"]*result[^"]*"[^>]*>/i).slice(1);
  for (const raw of blocks) {
    if (hits.length >= 20) break;
    const block = raw.split(/<\/li>/i)[0] ?? raw;
    const anchor = /<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i.exec(block);
    if (!anchor) continue;
    const href = decodeEntities(anchor[1]);
    if (!/^https?:\/\//i.test(href)) continue;
    const title = decodeEntities(strip(anchor[2]));
    const descM = /<p[^>]*>([\s\S]*?)<\/p>/i.exec(block);
    const citeM = /<cite[^>]*>([\s\S]*?)<\/cite>/i.exec(block);
    const desc = descM ? decodeEntities(strip(descM[1])) : "";
    let domain = "";
    if (citeM) domain = decodeEntities(strip(citeM[1]));
    else {
      const m = /([a-z2-7]{16,56}\.onion)/i.exec(href);
      if (m) domain = m[1];
    }
    if (!domain) {
      try { domain = new URL(href).hostname; } catch { domain = ""; }
    }
    hits.push({ title, url: href, description: desc, domain });
  }

  if (hits.length === 0) {
    const re = /href="(https?:\/\/[a-z2-7]{16,56}\.onion[^"]*)"[^>]*>([^<]{4,120})</gi;
    let m: RegExpExecArray | null;
    while ((m = re.exec(html)) && hits.length < 20) {
      const url = decodeEntities(m[1]);
      const title = decodeEntities(m[2].trim());
      const dm = /([a-z2-7]{16,56}\.onion)/i.exec(url);
      hits.push({ title, url, description: "", domain: dm ? dm[1] : "" });
    }
  }

  return hits;
}
