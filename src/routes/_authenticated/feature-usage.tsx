import { createFileRoute } from "@tanstack/react-router";
import { AdminShell } from "@/components/dashboard/admin-shell";
import { Zap } from "lucide-react";

export const Route = createFileRoute("/_authenticated/feature-usage")({
  ssr: false,
  component: FeatureUsagePage,
});

const FEATURES = ["Search", "Wishlist", "Checkout", "Coupons", "Chat", "Notifications"];

function FeatureUsagePage() {
  return (
    <AdminShell>
      <div className="space-y-5">
        <header>
          <h1 className="text-[22px] font-semibold tracking-tight">Feature Usage</h1>
          <p className="text-[13px] text-muted">Track adoption, retention, and growth per feature.</p>
        </header>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {FEATURES.map((f) => (
            <div key={f} className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
              <div className="flex items-center justify-between">
                <span className="text-[13.5px] font-medium">{f}</span>
                <Zap className="size-4 text-primary" />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] font-mono">
                <Stat label="Usage" value="—" />
                <Stat label="Retention" value="—" />
                <Stat label="Growth" value="—" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-muted uppercase tracking-widest text-[10px]">{label}</div>
      <div className="mt-0.5 text-foreground">{value}</div>
    </div>
  );
}
