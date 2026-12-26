import type { ReactNode } from "react";

interface Props {
  title: string;
  count?: number;
  children: ReactNode;
}

export default function Section({ title, count, children }: Props) {
  return (
    <section className="rounded-xl border border-pegasus-line bg-pegasus-panel p-4">
      <header className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-pegasus-accent">{title}</h2>
        {typeof count === "number" && (
          <span className="text-xs text-pegasus-muted">{count} total</span>
        )}
      </header>
      <div className="space-y-3 text-sm">{children}</div>
    </section>
  );
}
