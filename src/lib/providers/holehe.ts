import { safeFetch } from "@/lib/http";
import type { HoleheHit, ProviderError } from "@/types/osint";

interface HoleheProbe {
  platform: string;
  domain: string;
  category: string;
  check: (email: string) => Promise<boolean>;
}

const PROBES: HoleheProbe[] = [
  {
    platform: "GitHub",
    domain: "github.com",
    category: "coding",
    check: async (email) => {
      const res = await safeFetch("https://github.com/password_reset", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `email=${encodeURIComponent(email)}`
      });
      const text = await res.text().catch(() => "");
      return res.status === 200 && (text.includes("reset") || text.includes("sent"));
    }
  },
  {
    platform: "GitLab",
    domain: "gitlab.com",
    category: "coding",
    check: async (email) => {
      const res = await safeFetch("https://gitlab.com/users/password/new", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `user[email]=${encodeURIComponent(email)}`
      });
      return res.status === 200;
    }
  },
  {
    platform: "Reddit",
    domain: "reddit.com",
    category: "social",
    check: async (email) => {
      const res = await safeFetch("https://www.reddit.com/api/v1/password_reset", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `email=${encodeURIComponent(email)}`
      });
      return res.status === 200;
    }
  },
  {
    platform: "Discord",
    domain: "discord.com",
    category: "chat",
    check: async (email) => {
      const res = await safeFetch("https://discord.com/api/v9/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      return res.status === 200 || res.status === 204;
    }
  },
  {
    platform: "Spotify",
    domain: "spotify.com",
    category: "music",
    check: async (email) => {
      const res = await safeFetch("https://www.spotify.com/api/password-reset/v1/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      return res.status === 200;
    }
  },
  {
    platform: "Adobe",
    domain: "adobe.com",
    category: "design",
    check: async (email) => {
      const res = await safeFetch("https://auth.services.adobe.com/signup/v2/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      return res.status === 200;
    }
  },
  {
    platform: "Dropbox",
    domain: "dropbox.com",
    category: "storage",
    check: async (email) => {
      const res = await safeFetch("https://www.dropbox.com/forgot_password", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `email=${encodeURIComponent(email)}`
      });
      return res.status === 200;
    }
  },
  {
    platform: "LinkedIn",
    domain: "linkedin.com",
    category: "professional",
    check: async (email) => {
      const res = await safeFetch("https://www.linkedin.com/uas/request-password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `session_key=${encodeURIComponent(email)}`
      });
      return res.status === 200;
    }
  }
];

export async function holeheEmail(email: string): Promise<{ hits: HoleheHit[]; error: ProviderError | null }> {
  const results = await Promise.allSettled(
    PROBES.map(async (probe): Promise<HoleheHit> => {
      try {
        const exists = await probe.check(email);
        return {
          platform: probe.platform,
          domain: probe.domain,
          exists,
          recoveryHint: null,
          category: probe.category
        };
      } catch {
        return {
          platform: probe.platform,
          domain: probe.domain,
          exists: false,
          recoveryHint: null,
          category: probe.category
        };
      }
    })
  );

  const hits: HoleheHit[] = [];
  for (const r of results) {
    if (r.status === "fulfilled" && r.value.exists) hits.push(r.value);
  }

  return {
    hits,
    error: hits.length === 0
      ? { source: "holehe", reason: "no accounts detected via reset-password endpoint", hint: "Beberapa layanan memblokir endpoint reset dari datacenter IP; hasil bisa false negative." }
      : null
  };
}
