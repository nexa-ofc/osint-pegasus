export type Lang = "id" | "en";

export interface UsernameHit {
  site: string;
  url: string;
  status: "found" | "likely" | "none";
  evidence?: string;
}

export interface GitHubProfile {
  login: string;
  name: string | null;
  avatarUrl: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  publicRepos: number;
  followers: number;
  following: number;
  createdAt: string;
  htmlUrl: string;
}

export interface UsernameResult {
  query: string;
  github: GitHubProfile | null;
  hits: UsernameHit[];
  checkedAt: string;
}

export interface GravatarResult {
  exists: boolean;
  displayName: string | null;
  profileUrl: string | null;
  avatarUrl: string;
  accounts: { shortname: string; url: string }[];
}

export interface BreachHit {
  name: string;
  domain: string;
  breachDate: string;
  pwnCount: number;
  dataClasses: string[];
  description: string;
  source: string;
}

export interface BreachResult {
  email: string;
  sources: BreachHit[];
  checkedAt: string;
  note: string;
}

export interface WhoisInfo {
  registrar: string | null;
  createdDate: string | null;
  expiresDate: string | null;
  updatedDate: string | null;
  nameServers: string[];
  statuses: string[];
  registrantOrg: string | null;
  country: string | null;
}

export interface AhmiaHit {
  title: string;
  url: string;
  description: string;
  domain: string;
}

export interface RansomwatchVictim {
  postTitle: string;
  group: string;
  discovered: string;
  description: string;
  sourceUrl: string;
}

export interface DarkWebResult {
  query: string;
  ransomwatch: RansomwatchVictim[];
  ahmia: AhmiaHit[];
  checkedAt: string;
}

export interface DomainResult {
  query: string;
  subdomains: string[];
  whois: WhoisInfo | null;
  darkweb: DarkWebResult;
  checkedAt: string;
}

export interface EmailResult {
  query: string;
  gravatar: GravatarResult | null;
  breaches: BreachResult;
  domain: DomainResult | null;
  githubMentions: string[];
  checkedAt: string;
}
