"use client";

import { useState } from "react";
import type { Lang } from "@/types/osint";
import { t } from "@/lib/i18n";

type Mode = "username" | "email" | "domain";

interface Props {
  lang: Lang;
  loading: boolean;
  onSubmit: (mode: Mode, query: string) => void;
}

export default function QueryForm({ lang, loading, onSubmit }: Props) {
  const [mode, setMode] = useState<Mode>("username");
  const [query, setQuery] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    onSubmit(mode, q);
  }

  const modes: { id: Mode; label: string }[] = [
    { id: "username", label: t(lang, "modeUsername") },
    { id: "email", label: t(lang, "modeEmail") },
    { id: "domain", label: t(lang, "modeDomain") }
  ];

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex gap-1 rounded-lg border border-pegasus-line bg-pegasus-panel p-1 text-xs">
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`flex-1 px-3 py-2 rounded ${mode === m.id ? "bg-pegasus-accent text-pegasus-bg font-semibold" : "text-pegasus-muted"}`}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t(lang, "queryPlaceholder")}
          className="flex-1 rounded-lg border border-pegasus-line bg-pegasus-bg px-3 py-2 text-sm text-pegasus-text outline-none focus:border-pegasus-accent"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-pegasus-accent px-4 py-2 text-sm font-semibold text-pegasus-bg disabled:opacity-50"
        >
          {loading ? t(lang, "searching") : t(lang, "search")}
        </button>
      </div>
    </form>
  );
}

export type { Mode };
