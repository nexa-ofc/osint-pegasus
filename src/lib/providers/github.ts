import { safeJson } from "@/lib/http";
import type { GitHubProfile } from "@/types/osint";

interface RawUser {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  html_url: string;
}

export async function lookupGithub(username: string): Promise<GitHubProfile | null> {
  const data = await safeJson<RawUser>(
    `https://api.github.com/users/${encodeURIComponent(username)}`,
    { headers: { Accept: "application/vnd.github+json" } }
  );
  if (!data) return null;
  return {
    login: data.login,
    name: data.name,
    avatarUrl: data.avatar_url,
    bio: data.bio,
    company: data.company,
    location: data.location,
    blog: data.blog,
    publicRepos: data.public_repos,
    followers: data.followers,
    following: data.following,
    createdAt: data.created_at,
    htmlUrl: data.html_url
  };
}

export async function searchGithubEmailMentions(email: string): Promise<string[]> {
  const data = await safeJson<{ items?: { html_url: string }[] }>(
    `https://api.github.com/search/code?q=${encodeURIComponent(email + " in:file")}&per_page=10`,
    { headers: { Accept: "application/vnd.github+json" } }
  );
  return data?.items?.map((i) => i.html_url) ?? [];
}
