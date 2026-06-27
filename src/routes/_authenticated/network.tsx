import { createFileRoute } from "@tanstack/react-router";
import { AdminShell } from "@/components/dashboard/admin-shell";
import { ComingSoon } from "@/components/dashboard/empty-project";

export const Route = createFileRoute("/_authenticated/network")({
  ssr: false,
  component: () => (
    <AdminShell requireProject={false}>
      <ComingSoon
        title="Network"
        description="Inspect every request your users make — latency, status codes, payloads, and correlated sessions. Coming soon."
      />
    </AdminShell>
  ),
});
