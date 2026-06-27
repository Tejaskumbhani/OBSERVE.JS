import { createFileRoute } from "@tanstack/react-router";
import { AdminShell } from "@/components/dashboard/admin-shell";
import { MousePointerClick } from "lucide-react";

export const Route = createFileRoute("/_authenticated/heatmaps")({
  ssr: false,
  component: HeatmapsPage,
});

function HeatmapsPage() {
  return (
    <AdminShell>
      <div className="space-y-5">
        <header>
          <h1 className="text-[22px] font-semibold tracking-tight">Heatmaps</h1>
          <p className="text-[13px] text-muted">Clicks, scroll depth, and rage interactions per page.</p>
        </header>

        <div className="rounded-xl border border-white/8 bg-white/[0.02] p-12 text-center">
          <MousePointerClick className="mx-auto size-6 text-primary" />
          <h3 className="mt-3 text-[15px] font-medium">No tracked pages yet</h3>
          <p className="mt-1 text-[13px] text-muted">
            Heatmaps appear automatically once your SDK is installed and traffic starts flowing.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {["Click heatmap", "Scroll heatmap", "Mouse movement", "Dead clicks", "Rage clicks"].map((t) => (
            <div key={t} className="rounded-lg border border-white/8 bg-white/[0.02] p-3 text-center">
              <div className="text-[12px] font-medium">{t}</div>
              <div className="mt-1 text-[10.5px] font-mono uppercase tracking-widest text-muted">Idle</div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
