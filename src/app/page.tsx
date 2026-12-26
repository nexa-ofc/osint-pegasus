"use client";

import { useState } from "react";
import type { Lang, UsernameResult, EmailResult, DomainResult } from "@/types/osint";
import { t } from "@/lib/i18n";
import LangToggle from "@/components/LangToggle";
import QueryForm, { type Mode } from "@/components/QueryForm";
import Section from "@/components/Section";
import ResultCard from "@/components/ResultCard";

export default function Home() {
  const [lang, setLang] = useState<Lang>("id");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<
    | { kind: "username"; data: UsernameResult }
    | { kind: "email"; data: EmailResult }
    | { kind: "domain"; data: DomainResult }
    | null
  >(null);

  async function handleSubmit(mode: Mode, query: string) {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`/api/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query })
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({ error: "request failed" }));
        setError(j.error ?? "request failed");
        return;
      }
      const data = await res.json();
      if (mode === "username") setResult({ kind: "username", data });
      else if (mode === "email") setResult({ kind: "email", data });
      else setResult({ kind: "domain", data });
    } catch (e) {
      setError(e instanceof Error ? e.message : "network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 space-y-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-pegasus-text">{t(lang, "title")}</h1>
          <p className="text-sm text-pegasus-muted mt-1">{t(lang, "subtitle")}</p>
        </div>
        <LangToggle lang={lang} onChange={setLang} />
      </header>

      <QueryForm lang={lang} loading={loading} onSubmit={handleSubmit} />

      {error && (
        <div className="rounded-lg border border-pegasus-danger bg-pegasus-danger/10 p-3 text-sm text-pegasus-danger">
          {t(lang, "error")}: {error}
        </div>
      )}

      {result?.kind === "username" && <UsernameView lang={lang} data={result.data} />}
      {result?.kind === "email" && <EmailView lang={lang} data={result.data} />}
      {result?.kind === "domain" && <DomainView lang={lang} data={result.data} />}

      <footer className="pt-4 text-xs text-pegasus-muted border-t border-pegasus-line">
        {t(lang, "tip")}
      </footer>
    </main>
  );
}

function UsernameView({ lang, data }: { lang: Lang; data: UsernameResult }) {
  return (
    <div className="space-y-4">
      <Section title={t(lang, "github")}>
        {data.github ? (
          <div className="flex gap-3 items-start">
            <img src={data.github.avatarUrl} alt="" className="w-14 h-14 rounded-full border border-pegasus-line" />
            <div className="flex-1 space-y-1">
              <a href={data.github.htmlUrl} target="_blank" rel="noreferrer" className="text-pegasus-accent font-semibold hover:underline">
                {data.github.name ?? data.github.login}
              </a>
              {data.github.bio && <p className="text-pegasus-muted">{data.github.bio}</p>}
              <div className="flex flex-wrap gap-3 text-xs text-pegasus-muted">
                <span>Repos: {data.github.publicRepos}</span>
                <span>Followers: {data.github.followers}</span>
                <span>Following: {data.github.following}</span>
                {data.github.location && <span>Loc: {data.github.location}</span>}
                {data.github.company && <span>Org: {data.github.company}</span>}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-pegasus-muted">{t(lang, "none")}</p>
        )}
      </Section>

      <Section title={t(lang, "platformHits")} count={data.hits.length}>
        {data.hits.length === 0 ? (
          <p className="text-pegasus-muted">{t(lang, "none")}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {data.hits.map((h) => (
              <a key={h.site} href={h.url} target="_blank" rel="noreferrer" className="rounded-lg border border-pegasus-line bg-pegasus-bg/60 p-2 hover:border-pegasus-accent">
                <div className="font-medium text-pegasus-text">{h.site}</div>
                <div className="text-xs text-pegasus-muted truncate">{h.url}</div>
              </a>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}

function EmailView({ lang, data }: { lang: Lang; data: EmailResult }) {
  return (
    <div className="space-y-4">
      <Section title={t(lang, "gravatar")}>
        {data.gravatar?.exists ? (
          <div className="flex gap-3 items-start">
            <img src={data.gravatar.avatarUrl} alt="" className="w-14 h-14 rounded-full border border-pegasus-line" />
            <div className="flex-1 space-y-1">
              <div className="font-semibold text-pegasus-text">{data.gravatar.displayName ?? "(no name)"}</div>
              {data.gravatar.profileUrl && (
                <a href={data.gravatar.profileUrl} target="_blank" rel="noreferrer" className="text-xs text-pegasus-accent break-all">
                  {data.gravatar.profileUrl}
                </a>
              )}
              {data.gravatar.accounts.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {data.gravatar.accounts.map((a) => (
                    <a key={a.url} href={a.url} target="_blank" rel="noreferrer" className="text-xs px-2 py-1 rounded border border-pegasus-line hover:border-pegasus-accent">
                      {a.shortname}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <p className="text-pegasus-muted">{t(lang, "none")}</p>
        )}
      </Section>

      <Section title={t(lang, "breaches")} count={data.breaches.sources.length}>
        <p className="text-xs text-pegasus-muted">{t(lang, "breachNote")}</p>
        {data.breaches.sources.length === 0 ? (
          <p className="text-pegasus-muted">{t(lang, "none")}</p>
        ) : (
          <div className="space-y-2">
            {data.breaches.sources.map((b, i) => (
              <ResultCard key={i} label={b.name}>
                <div>{b.description}</div>
                <div className="text-xs text-pegasus-muted mt-1">
                  {b.breachDate || "unknown date"} · fields: {b.dataClasses.join(", ") || "-"} · {b.source}
                </div>
              </ResultCard>
            ))}
          </div>
        )}
      </Section>

      <Section title={t(lang, "githubMentions")} count={data.githubMentions.length}>
        {data.githubMentions.length === 0 ? (
          <p className="text-pegasus-muted">{t(lang, "none")}</p>
        ) : (
          <ul className="space-y-1">
            {data.githubMentions.map((u) => (
              <li key={u}>
                <a href={u} target="_blank" rel="noreferrer" className="text-pegasus-accent break-all hover:underline text-xs">
                  {u}
                </a>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {data.domain && <DomainView lang={lang} data={data.domain} />}
    </div>
  );
}

function DomainView({ lang, data }: { lang: Lang; data: DomainResult }) {
  return (
    <div className="space-y-4">
      <Section title={t(lang, "subdomains")} count={data.subdomains.length}>
        {data.subdomains.length === 0 ? (
          <p className="text-pegasus-muted">{t(lang, "none")}</p>
        ) : (
          <div className="max-h-64 overflow-auto space-y-1 font-mono text-xs">
            {data.subdomains.map((s) => (
              <div key={s} className="text-pegasus-text">{s}</div>
            ))}
          </div>
        )}
      </Section>

      <Section title={t(lang, "whois")}>
        {data.whois ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <ResultCard label="Registrar">{data.whois.registrar ?? "-"}</ResultCard>
            <ResultCard label="Created">{data.whois.createdDate ?? "-"}</ResultCard>
            <ResultCard label="Expires">{data.whois.expiresDate ?? "-"}</ResultCard>
            <ResultCard label="Updated">{data.whois.updatedDate ?? "-"}</ResultCard>
            <ResultCard label="Nameservers">{data.whois.nameServers.join(", ") || "-"}</ResultCard>
            <ResultCard label="Org">{data.whois.registrantOrg ?? "-"}</ResultCard>
            <ResultCard label="Country">{data.whois.country ?? "-"}</ResultCard>
            <ResultCard label="Status">{data.whois.statuses.join(", ") || "-"}</ResultCard>
          </div>
        ) : (
          <p className="text-pegasus-muted">{t(lang, "none")}</p>
        )}
      </Section>

      <Section title={t(lang, "darkweb")}>
        <div className="space-y-4">
          <div>
            <h3 className="text-xs uppercase tracking-wider text-pegasus-muted mb-2">{t(lang, "ransomwatch")}</h3>
            {data.darkweb.ransomwatch.length === 0 ? (
              <p className="text-pegasus-muted">{t(lang, "none")}</p>
            ) : (
              <div className="space-y-2">
                {data.darkweb.ransomwatch.map((r, i) => (
                  <ResultCard key={i} label={r.group || "unknown group"}>
                    <div className="font-medium">{r.postTitle}</div>
                    {r.description && <div className="text-xs text-pegasus-muted mt-1">{r.description}</div>}
                    <div className="text-xs text-pegasus-muted mt-1">{r.discovered}</div>
                    {r.sourceUrl && (
                      <a href={r.sourceUrl} target="_blank" rel="noreferrer" className="text-xs text-pegasus-accent break-all">
                        {r.sourceUrl}
                      </a>
                    )}
                  </ResultCard>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-wider text-pegasus-muted mb-2">{t(lang, "ahmia")}</h3>
            {data.darkweb.ahmia.length === 0 ? (
              <p className="text-pegasus-muted">{t(lang, "none")}</p>
            ) : (
              <div className="space-y-2">
                {data.darkweb.ahmia.map((a, i) => (
                  <ResultCard key={i} label={a.domain || "onion"}>
                    <div className="font-medium">{a.title}</div>
                    {a.description && <div className="text-xs text-pegasus-muted mt-1">{a.description}</div>}
                    <div className="text-xs text-pegasus-muted mt-1 break-all">{a.url}</div>
                  </ResultCard>
                ))}
              </div>
            )}
          </div>
        </div>
      </Section>
    </div>
  );
}
