import { safeFetch } from "@/lib/http";
import type { UsernameHit } from "@/types/osint";

interface SiteProbe {
  site: string;
  category: string;
  url: (u: string) => string;
  confidence: "high" | "medium" | "low";
  check: (status: number, body: string) => boolean;
  requiresBody?: boolean;
}

// Site list diambil dari pola WhatsMyName/Maigret yang stabil per 2026.
// Situs soft-wall (balas 200 walau user tidak ada) tidak dimasukkan mentah —
// hanya yang punya sinyal 404 tegas, JSON API, atau penanda body khas.
const PROBES: SiteProbe[] = [
  { site: "GitHub", category: "coding", url: (u) => `https://github.com/${u}`, confidence: "high", check: (s) => s === 200 },
  { site: "GitLab", category: "coding", url: (u) => `https://gitlab.com/${u}`, confidence: "high", check: (s) => s === 200 },
  { site: "Bitbucket", category: "coding", url: (u) => `https://bitbucket.org/${u}`, confidence: "high", check: (s) => s === 200 },
  { site: "Codeberg", category: "coding", url: (u) => `https://codeberg.org/${u}`, confidence: "high", check: (s) => s === 200 },
  { site: "Reddit", category: "social", url: (u) => `https://www.reddit.com/user/${u}/about.json`, confidence: "high", check: (s, b) => s === 200 && b.includes(`"name"`) && !b.includes(`"error": 404`), requiresBody: true },
  { site: "Hacker News", category: "tech", url: (u) => `https://news.ycombinator.com/user?id=${u}`, confidence: "high", check: (s, b) => s === 200 && b.includes("karma") && b.includes("created"), requiresBody: true },
  { site: "Telegram", category: "chat", url: (u) => `https://t.me/${u}`, confidence: "high", check: (s, b) => s === 200 && b.includes("tgme_page_title"), requiresBody: true },
  { site: "Keybase", category: "crypto", url: (u) => `https://keybase.io/_/api/1.0/user/lookup.json?username=${u}`, confidence: "high", check: (s, b) => s === 200 && b.includes(`"status":{"code":0`), requiresBody: true },
  { site: "npm", category: "coding", url: (u) => `https://registry.npmjs.org/-/user/org.couchdb.user:${u}`, confidence: "high", check: (s, b) => s === 200 && b.includes(`"_id":"org.couchdb.user:`), requiresBody: true },
  { site: "Docker Hub", category: "coding", url: (u) => `https://hub.docker.com/v2/users/${u}/`, confidence: "high", check: (s) => s === 200 },
  { site: "PyPI", category: "coding", url: (u) => `https://pypi.org/user/${u}/`, confidence: "high", check: (s) => s === 200 },
  { site: "Mastodon.social", category: "social", url: (u) => `https://mastodon.social/api/v2/search?q=${u}&type=accounts`, confidence: "high", check: (s, b) => s === 200 && b.includes(`"username":"${u}"`), requiresBody: true },
  { site: "Dev.to", category: "coding", url: (u) => `https://dev.to/api/users/by_username?url=${u}`, confidence: "high", check: (s, b) => s === 200 && b.includes(`"username"`), requiresBody: true },
  { site: "Twitch", category: "gaming", url: (u) => `https://www.twitch.tv/${u}`, confidence: "medium", check: (s) => s === 200 },
  { site: "Steam", category: "gaming", url: (u) => `https://steamcommunity.com/id/${u}`, confidence: "medium", check: (s, b) => s === 200 && b.includes("profile_header") && !b.includes("profile_fatalerror"), requiresBody: true },
  { site: "YouTube", category: "media", url: (u) => `https://www.youtube.com/@${u}`, confidence: "medium", check: (s, b) => s === 200 && b.includes("channelId") && !b.includes("not found"), requiresBody: true },
  { site: "Medium", category: "blog", url: (u) => `https://medium.com/@${u}`, confidence: "medium", check: (s) => s === 200 },
  { site: "Replit", category: "coding", url: (u) => `https://replit.com/@${u}`, confidence: "medium", check: (s) => s === 200 },
  { site: "Kaggle", category: "data", url: (u) => `https://www.kaggle.com/${u}`, confidence: "medium", check: (s) => s === 200 },
  { site: "Dribbble", category: "design", url: (u) => `https://dribbble.com/${u}`, confidence: "medium", check: (s) => s === 200 },
  { site: "Behance", category: "design", url: (u) => `https://www.behance.net/${u}`, confidence: "medium", check: (s) => s === 200 },
  { site: "SoundCloud", category: "music", url: (u) => `https://soundcloud.com/${u}`, confidence: "medium", check: (s) => s === 200 },
  { site: "Vimeo", category: "media", url: (u) => `https://vimeo.com/${u}`, confidence: "medium", check: (s) => s === 200 },
  { site: "Ko-fi", category: "donation", url: (u) => `https://ko-fi.com/${u}`, confidence: "medium", check: (s) => s === 200 },
  { site: "Buy Me a Coffee", category: "donation", url: (u) => `https://www.buymeacoffee.com/${u}`, confidence: "medium", check: (s) => s === 200 },
  { site: "Linktree", category: "profile", url: (u) => `https://linktr.ee/${u}`, confidence: "medium", check: (s) => s === 200 },
  { site: "About.me", category: "profile", url: (u) => `https://about.me/${u}`, confidence: "medium", check: (s) => s === 200 },
  { site: "Flickr", category: "photo", url: (u) => `https://www.flickr.com/people/${u}`, confidence: "medium", check: (s) => s === 200 },
  { site: "Tumblr", category: "blog", url: (u) => `https://${u}.tumblr.com`, confidence: "medium", check: (s) => s === 200 },
  { site: "WordPress.com", category: "blog", url: (u) => `https://${u}.wordpress.com`, confidence: "medium", check: (s) => s === 200 },
  { site: "Patreon", category: "donation", url: (u) => `https://www.patreon.com/${u}`, confidence: "medium", check: (s) => s === 200 },
  { site: "Product Hunt", category: "tech", url: (u) => `https://www.producthunt.com/@${u}`, confidence: "medium", check: (s) => s === 200 },
  { site: "Hugging Face", category: "ai", url: (u) => `https://huggingface.co/${u}`, confidence: "high", check: (s) => s === 200 },
  { site: "Stack Overflow", category: "coding", url: (u) => `https://stackoverflow.com/users/${u}`, confidence: "medium", check: (s) => s === 200 },
  { site: "CodePen", category: "coding", url: (u) => `https://codepen.io/${u}`, confidence: "medium", check: (s) => s === 200 },
  { site: "JSFiddle", category: "coding", url: (u) => `https://jsfiddle.net/user/${u}`, confidence: "medium", check: (s) => s === 200 },
  { site: "Gitea", category: "coding", url: (u) => `https://gitea.com/${u}`, confidence: "high", check: (s) => s === 200 }
];

export async function probeUsername(username: string): Promise<{ hits: UsernameHit[]; engines: string[] }> {
  const tasks = PROBES.map(async (probe): Promise<UsernameHit | null> => {
    const url = probe.url(username);
    try {
      const res = await safeFetch(url, {
        method: "GET",
        timeoutMs: 9000,
        retries: 0,
        headers: probe.requiresBody
          ? { Accept: "application/json, text/html;q=0.9" }
          : { Accept: "text/html,application/json" }
      });
      const body = probe.requiresBody ? await res.text().catch(() => "") : "";
      const ok = probe.check(res.status, body);
      if (!ok) return null;
      const cleanUrl = probe.requiresBody
        ? url.replace(/\/about\.json$/, "").replace(/\?_\/api.*/, "").replace(/\/api\/.*/, "")
        : url;
      return {
        site: probe.site,
        url: cleanUrl,
        confidence: probe.confidence,
        category: probe.category,
        evidence: `HTTP ${res.status}`
      };
    } catch {
      return null;
    }
  });

  const results = await Promise.allSettled(tasks);
  const hits: UsernameHit[] = [];
  for (const r of results) {
    if (r.status === "fulfilled" && r.value) hits.push(r.value);
  }
  const order = { high: 0, medium: 1, low: 2 };
  hits.sort((a, b) => order[a.confidence] - order[b.confidence]);

  return {
    hits,
    engines: ["maigret-style", "whatsmyname-subset", "direct-probe"]
  };
}
