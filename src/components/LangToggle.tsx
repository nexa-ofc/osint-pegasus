"use client";

import type { Lang } from "@/types/osint";

interface Props {
  lang: Lang;
  onChange: (l: Lang) => void;
}

export default function LangToggle({ lang, onChange }: Props) {
  return (
    <div className="flex gap-1 rounded-lg border border-pegasus-line bg-pegasus-panel p-1 text-xs">
      <button
        onClick={() => onChange("id")}
        className={`px-3 py-1 rounded ${lang === "id" ? "bg-pegasus-accent text-pegasus-bg font-semibold" : "text-pegasus-muted"}`}
      >
        ID
      </button>
      <button
        onClick={() => onChange("en")}
        className={`px-3 py-1 rounded ${lang === "en" ? "bg-pegasus-accent text-pegasus-bg font-semibold" : "text-pegasus-muted"}`}
      >
        EN
      </button>
    </div>
  );
}
