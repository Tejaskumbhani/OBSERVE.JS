import type { ReactNode } from "react";

export function CodeSnippet({
  filename = "index.html",
  children,
}: {
  filename?: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-[#0f0f12] border border-border rounded-xl overflow-hidden shadow-2xl">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-[#0a0a0d]">
        <div className="flex gap-1.5">
          <div className="size-3 rounded-full bg-zinc-700"></div>
          <div className="size-3 rounded-full bg-zinc-700"></div>
          <div className="size-3 rounded-full bg-zinc-700"></div>
        </div>
        <span className="text-[10px] font-mono text-muted uppercase tracking-widest">{filename}</span>
      </div>
      <pre className="p-6 font-mono text-sm leading-relaxed overflow-x-auto">{children}</pre>
    </div>
  );
}
