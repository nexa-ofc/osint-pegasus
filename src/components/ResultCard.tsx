import type { ReactNode } from "react";

interface Props {
  label: string;
  children: ReactNode;
}

export default function ResultCard({ label, children }: Props) {
  return (
    <div className="rounded-lg border border-pegasus-line bg-pegasus-bg/60 p-3">
      <div className="text-xs uppercase tracking-wider text-pegasus-muted mb-1">{label}</div>
      <div className="text-sm text-pegasus-text break-words">{children}</div>
    </div>
  );
}
