import type { Lang } from "@/types/osint";

export const dict = {
  id: {
    title: "OSINT Pegasus",
    subtitle: "Dashboard OSINT multi-engine — clear web + pintu ke dark web tanpa masuk. Tanpa kartu kredit, tanpa root.",
    queryPlaceholder: "username, email, atau domain",
    modeUsername: "Username",
    modeEmail: "Email",
    modeDomain: "Domain",
    search: "Cari",
    searching: "Mencari…",
    github: "GitHub",
    platformHits: "Jejak platform lain",
    gravatar: "Gravatar",
    holehe: "Akun terdaftar (Holehe-style)",
    breaches: "Kebocoran data (publik)",
    breachNote: "Sumber publik gratis: checkleaked.cc + leakcheck.io. Isi LEAKCHECK_API_KEY untuk cakupan lebih luas.",
    githubMentions: "Sebutan email di GitHub publik",
    domain: "Domain",
    subdomains: "Subdomain (multi-source)",
    whois: "WHOIS",
    darkweb: "Dark web (tanpa masuk)",
    ransomwatch: "Leak site ransomware (ransomwatch)",
    ahmia: "Ahmia (gateway clear web)",
    none: "Tidak ada data",
    error: "Terjadi kesalahan",
    total: "total",
    reset: "Reset",
    tip: "Kueri tidak disimpan. Semua panggilan dari server Vercel."
  },
  en: {
    title: "OSINT Pegasus",
    subtitle: "Multi-engine OSINT dashboard — clear web + dark web doorway without entering. No card, no root.",
    queryPlaceholder: "username, email, or domain",
    modeUsername: "Username",
    modeEmail: "Email",
    modeDomain: "Domain",
    search: "Search",
    searching: "Searching…",
    github: "GitHub",
    platformHits: "Other platform footprints",
    gravatar: "Gravatar",
    holehe: "Registered accounts (Holehe-style)",
    breaches: "Data breaches (public)",
    breachNote: "Free public sources: checkleaked.cc + leakcheck.io. Set LEAKCHECK_API_KEY for wider coverage.",
    githubMentions: "Email mentions in public GitHub",
    domain: "Domain",
    subdomains: "Subdomains (multi-source)",
    whois: "WHOIS",
    darkweb: "Dark web (no entry)",
    ransomwatch: "Ransomware leak sites (ransomwatch)",
    ahmia: "Ahmia (clear web gateway)",
    none: "No data",
    error: "Something went wrong",
    total: "total",
    reset: "Reset",
    tip: "Queries are not stored. All calls come from the Vercel server."
  }
} as const;

export function t(lang: Lang, key: keyof typeof dict["id"]): string {
  return dict[lang][key];
}
