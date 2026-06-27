import { createFileRoute } from "@tanstack/react-router";
import { AdminShell } from "@/components/dashboard/admin-shell";
import { ComingSoon } from "@/components/dashboard/empty-project";

export const Route = createFileRoute("/_authenticated/ai-insights")({
  ssr: false,
  component: () => (
    <AdminShell requireProject={false}>
      <ComingSoon
        title="AI Insights"
        description="Anomaly detection, automatic root-cause summaries, and natural-language queries across your telemetry. Coming soon."
      />
    </AdminShell>
  ),
});
