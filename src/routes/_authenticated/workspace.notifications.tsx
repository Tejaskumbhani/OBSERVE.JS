import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Panel } from "@/components/workspace/shell";
import { Bell, Clock } from "lucide-react";

export const Route = createFileRoute("/_authenticated/workspace/notifications")({
  component: NotificationsPage,
});

function NotificationsPage() {
  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Decide what we tell you about, and where."
      />
      <Panel>
        <div className="py-12 text-center max-w-md mx-auto">
          <span className="grid place-items-center size-11 rounded-full bg-primary/10 border border-primary/30 mx-auto mb-4">
            <Bell className="size-4 text-primary" />
          </span>
          <h3 className="text-[15px] font-semibold tracking-tight">
            Notifications aren't live yet
          </h3>
          <p className="mt-2 text-[13px] text-muted">
            Alert rules, digests and channel integrations (Email, Slack, Webhooks)
            are on the roadmap for Observe.js. We'll turn them on here as soon as
            they ship — nothing on this page is active today.
          </p>
          <div className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-muted font-mono uppercase tracking-widest">
            <Clock className="size-3" /> Coming soon
          </div>
        </div>
      </Panel>
    </div>
  );
}
