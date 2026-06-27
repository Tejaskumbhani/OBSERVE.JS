import { createFileRoute } from "@tanstack/react-router";
import { AdminShell } from "@/components/dashboard/admin-shell";
import { Activity, Users, Globe, Zap } from "lucide-react";

export const Route = createFileRoute("/_authenticated/realtime")({
  ssr: false,
  component: RealtimePage,
});

function RealtimePage() {
  return (
    <AdminShell>
      <div className="space-y-6">
        <header className="flex items-end justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-emerald-400">
              <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live
            </div>
            <h1 className="mt-1 text-[22px] font-semibold tracking-tight">Realtime</h1>
            <p className="text-[13px] text-muted">Visitors, sessions, and events streaming in right now.</p>
          </div>
        </header>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Live visitors", value: "0", icon: Users },
            { label: "Active sessions", value: "0", icon: Activity },
            { label: "Pages / min", value: "0", icon: Globe },
            { label: "Events / min", value: "0", icon: Zap },
          ].map((m) => (
            <div key={m.label} className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-widest text-muted font-mono">{m.label}</span>
                <m.icon className="size-3.5 text-primary" />
              </div>
              <div className="mt-2 text-[28px] font-semibold tracking-tight">{m.value}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-3">
          <Panel title="Live event feed" empty="Waiting for first event…" />
          <Panel title="Live sessions" empty="No active sessions right now." />
          <Panel title="Current pages" empty="No traffic in the last minute." />
          <Panel title="Realtime errors" empty="No errors. Nice." />
        </div>
      </div>
    </AdminShell>
  );
}

function Panel({ title, empty }: { title: string; empty: string }) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.02]">
      <div className="px-4 py-3 border-b border-white/8 text-[12px] font-mono uppercase tracking-widest text-muted">
        {title}
      </div>
      <div className="p-8 text-center text-[12.5px] text-muted">{empty}</div>
    </div>
  );
}
