import { safeJson } from "@/lib/http";
import type { RansomwatchVictim } from "@/types/osint";

interface RansomwatchEntry {
  post_title?: string;
  group_name?: string;
  discovered?: string;
  description?: string;
  post_url?: string;
}

export async function lookupRansomwatch(domain: string): Promise<RansomwatchVictim[]> {
  const raw = await safeJson<RansomwatchEntry[]>(
    `https://raw.githubusercontent.com/joshhighet/ransomwatch/main/posts.json`,
    { timeoutMs: 20000 }
  );
  if (!Array.isArray(raw)) return [];
  const q = domain.toLowerCase();
  const matched = raw.filter((e) => {
    const t = (e.post_title ?? "").toLowerCase();
    const d = (e.description ?? "").toLowerCase();
    return t.includes(q) || d.includes(q);
  });
  return matched.slice(0, 50).map((e) => ({
    postTitle: e.post_title ?? "",
    group: e.group_name ?? "",
    discovered: e.discovered ?? "",
    description: e.description ?? "",
    sourceUrl: e.post_url ?? ""
  }));
}
