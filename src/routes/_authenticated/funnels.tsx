import { createFileRoute, Link } from "@tanstack/react-router";
import { AdminShell } from "@/components/dashboard/admin-shell";
import { LineChart, Plus } from "lucide-react";

export const Route = createFileRoute("/_authenticated/funnels")({
  ssr: false,
  component: FunnelsPage,
});

const SAMPLES = [
  { name: "Signup funnel", steps: 4, conv: "—" },
  { name: "Checkout funnel", steps: 5, conv: "—" },
  { name: "Purchase funnel", steps: 6, conv: "—" },
];

function FunnelsPage() {
  return (
    <AdminShell>
      <div className="space-y-5">
        <header className="flex items-end justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-[22px] font-semibold tracking-tight">Funnels</h1>
            <p className="text-[13px] text-muted">Track conversion across multi-step user flows.</p>
          </div>
          <button className="inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-[12.5px] font-medium">
            <Plus className="size-3.5" /> New funnel
          </button>
        </header>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {SAMPLES.map((f) => (
            <Link
              key={f.name}
              to="/journey"
              className="rounded-xl border border-white/8 bg-white/[0.02] hover:bg-white/[0.04] p-4 transition-colors block"
            >
              <div className="flex items-center justify-between">
                <span className="text-[13.5px] font-medium">{f.name}</span>
                <LineChart className="size-4 text-primary" />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] font-mono">
                <div>
                  <div className="text-muted uppercase tracking-widest text-[10px]">Steps</div>
                  <div className="mt-0.5 text-foreground">{f.steps}</div>
                </div>
                <div>
                  <div className="text-muted uppercase tracking-widest text-[10px]">Conversion</div>
                  <div className="mt-0.5 text-foreground">{f.conv}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
