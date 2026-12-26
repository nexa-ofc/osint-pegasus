import { safeFetch } from "@/lib/http";
import type { UsernameHit } from "@/types/osint";

interface Probe {
  site: string;
  url: (u: string) => string;
  existsOn: (status: number, body: string) => boolean;
}

const PROBES: Probe[] = [
  { site: "GitHub", url: (u) => `https://github.com/${u}`, existsOn: (s) => s === 200 },
  { site: "GitLab", url: (u) => `https://gitlab.com/${u}`, existsOn: (s) => s === 200 },
  { site: "Reddit", url: (u) => `https://www.reddit.com/user/${u}`, existsOn: (s) => s === 200 },
  { site: "X", url: (u) => `https://x.com/${u}`, existsOn: (s) => s === 200 },
  { site: "Instagram", url: (u) => `https://www.instagram.com/${u}/`, existsOn: (s) => s === 200 },
  { site: "TikTok", url: (u) => `https://www.tiktok.com/@${u}`, existsOn: (s) => s === 200 },
  { site: "Medium", url: (u) => `https://medium.com/@${u}`, existsOn: (s) => s === 200 },
  { site: "Dev.to", url: (u) => `https://dev.to/${u}`, existsOn: (s) => s === 200 },
  { site: "Keybase", url: (u) => `https://keybase.io/${u}`, existsOn: (s) => s === 200 },
  { site: "Pinterest", url: (u) => `https://www.pinterest.com/${u}/`, existsOn: (s) => s === 200 },
  { site: "Steam", url: (u) => `https://steamcommunity.com/id/${u}`, existsOn: (s) => s === 200 },
  { site: "Hacker News", url: (u) => `https://news.ycombinator.com/user?id=${u}`, existsOn: (s, b) => s === 200 && b.includes("karma") },
  { site: "Product Hunt", url: (u) => `https://www.producthunt.com/@${u}`, existsOn: (s) => s === 200 },
  { site: "Replit", url: (u) => `https://replit.com/@${u}`, existsOn: (s) => s === 200 },
  { site: "Kaggle", url: (u) => `https://www.kaggle.com/${u}`, existsOn: (s) => s === 200 },
  { site: "Dribbble", url: (u) => `https://dribbble.com/${u}`, existsOn: (s) => s === 200 },
  { site: "Behance", url: (u) => `https://www.behance.net/${u}`, existsOn: (s) => s === 200 },
  { site: "SoundCloud", url: (u) => `https://soundcloud.com/${u}`, existsOn: (s) => s === 200 },
  { site: "Twitch", url: (u) => `https://www.twitch.tv/${u}`, existsOn: (s) => s === 200 },
  { site: "YouTube", url: (u) => `https://www.youtube.com/@${u}`, existsOn: (s) => s === 200 },
  { site: "Vimeo", url: (u) => `https://vimeo.com/${u}`, existsOn: (s) => s === 200 },
  { site: "Flickr", url: (u) => `https://www.flickr.com/people/${u}`, existsOn: (s) => s === 200 },
  { site: "Tumblr", url: (u) => `https://${u}.tumblr.com`, existsOn: (s) => s === 200 },
  { site: "WordPress", url: (u) => `https://${u}.wordpress.com`, existsOn: (s) => s === 200 },
  { site: "Bitbucket", url: (u) => `https://bitbucket.org/${u}`, existsOn: (s) => s === 200 },
  { site: "Codeberg", url: (u) => `https://codeberg.org/${u}`, existsOn: (s) => s === 200 },
  { site: "Mastodon.social", url: (u) => `https://mastodon.social/@${u}`, existsOn: (s) => s === 200 },
  { site: "Bluesky", url: (u) => `https://bsky.app/profile/${u}.bsky.social`, existsOn: (s) => s === 200 },
  { site: "Threads", url: (u) => `https://www.threads.net/@${u}`, existsOn: (s) => s === 200 },
  { site: "Telegram", url: (u) => `https://t.me/${u}`, existsOn: (s, b) => s === 200 && b.includes("tgme_page_title") },
  { site: "Patreon", url: (u) => `https://www.patreon.com/${u}`, existsOn: (s) => s === 200 },
  { site: "Ko-fi", url: (u) => `https://ko-fi.com/${u}`, existsOn: (s) => s === 200 },
  { site: "Buy Me a Coffee", url: (u) => `https://www.buymeacoffee.com/${u}`, existsOn: (s) => s === 200 },
  { site: "Linktree", url: (u) => `https://linktr.ee/${u}`, existsOn: (s) => s === 200 },
  { site: "About.me", url: (u) => `https://about.me/${u}`, existsOn: (s) => s === 200 },
  { site: "Gravatar", url: (u) => `https://gravatar.com/${u}`, existsOn: (s) => s === 200 },
  { site: "Docker Hub", url: (u) => `https://hub.docker.com/u/${u}`, existsOn: (s) => s === 200 },
  { site: "npm", url: (u) => `https://www.npmjs.com/~${u}`, existsOn: (s) => s === 200 },
  { site: "PyPI", url: (u) => `https://pypi.org/user/${u}/`, existsOn: (s) => s === 200 },
  { site: "Hugging Face", url: (u) => `https://huggingface.co/${u}`, existsOn: (s) => s === 200 }
];

export async function probeUsername(username: string): Promise<UsernameHit[]> {
  const tasks = PROBES.map(async (probe): Promise<UsernameHit> => {
    const url = probe.url(username);
    try {
      const res = await safeFetch(url, { method: "GET", timeoutMs: 8000, retries: 0 });
      const body = probe.existsOn(res.status, "") ? "" : await res.text().catch(() => "");
      const ok = probe.existsOn(res.status, body);
      return { site: probe.site, url, status: ok ? "found" : "none", evidence: `HTTP ${res.status}` };
    } catch {
      return { site: probe.site, url, status: "none", evidence: "timeout" };
    }
  });
  const results = await Promise.allSettled(tasks);
  return results
    .filter((r): r is PromiseFulfilledResult<UsernameHit> => r.status === "fulfilled" && r.value.status === "found")
    .map((r) => r.value);
}
