import { createFileRoute } from "@tanstack/react-router";
import { AdminShell } from "@/components/dashboard/admin-shell";
import { ComingSoon } from "@/components/dashboard/empty-project";

export const Route = createFileRoute("/_authenticated/performance")({
  ssr: false,
  component: () => (
    <AdminShell requireProject={false}>
      <ComingSoon
        title="Performance"
        description="Core Web Vitals, slow pages, slow components, and regression alerts per release. Coming soon."
      />
    </AdminShell>
  ),
});
