import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Panel } from "@/components/workspace/shell";
import { Bell, Mail, MessageSquare, Webhook } from "lucide-react";

export const Route = createFileRoute("/_authenticated/workspace/notifications")({
  component: NotificationsPage,
});

const CHANNELS = [
  { id: "email", icon: Mail, label: "Email", value: "On — daily digest", enabled: true },
  { id: "slack", icon: MessageSquare, label: "Slack", value: "Not connected", enabled: false },
  { id: "webhook", icon: Webhook, label: "Webhook", value: "Not configured", enabled: false },
];

const ALERTS = [
  { label: "Spike in errors", desc: "New error type appears or count surges 5×", on: true },
  { label: "Performance regression", desc: "Core Web Vitals drop in the 75th percentile", on: true },
  { label: "Usage limits", desc: "When the workspace nears its monthly cap", on: true },
  { label: "Weekly digest", desc: "A summary of key metrics every Monday", on: false },
];

function NotificationsPage() {
  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Decide what we tell you about, and where."
      />
      <div className="grid lg:grid-cols-2 gap-5">
        <Panel title="Channels">
          <ul className="divide-y divide-white/8">
            {CHANNELS.map((c) => {
              const Icon = c.icon;
              return (
                <li key={c.id} className="py-3 flex items-center gap-3">
                  <span className="grid place-items-center size-8 rounded-md bg-white/[0.04] border border-white/8">
                    <Icon className="size-3.5 text-foreground/80" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-medium">{c.label}</div>
                    <div className="text-[11.5px] text-muted">{c.value}</div>
                  </div>
                  <button
                    className={
                      "rounded-md px-2.5 py-1 text-[12px] " +
                      (c.enabled
                        ? "border border-white/10 bg-white/[0.025] hover:bg-white/[0.05]"
                        : "border border-primary/40 bg-primary/10 text-primary hover:bg-primary/15")
                    }
                  >
                    {c.enabled ? "Manage" : "Connect"}
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel title="Alerts" description="Toggle which signals trigger a notification.">
          <ul className="divide-y divide-white/8">
            {ALERTS.map((a) => (
              <li key={a.label} className="py-3 flex items-start gap-3">
                <Bell className="size-3.5 text-primary mt-1 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-[13.5px] font-medium">{a.label}</div>
                  <div className="text-[11.5px] text-muted">{a.desc}</div>
                </div>
                <Toggle initial={a.on} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

function Toggle({ initial }: { initial: boolean }) {
  return (
    <label className="relative inline-flex items-center cursor-pointer">
      <input type="checkbox" defaultChecked={initial} className="sr-only peer" />
      <span className="w-9 h-5 bg-white/10 rounded-full peer-checked:bg-primary transition-colors" />
      <span className="absolute left-0.5 top-0.5 size-4 bg-white rounded-full transition-transform peer-checked:translate-x-4" />
    </label>
  );
}
