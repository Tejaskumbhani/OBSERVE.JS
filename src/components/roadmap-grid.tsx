import { CheckCircle2, CircleDashed, Loader2 } from "lucide-react";

export type RoadmapStatus = "shipped" | "in-progress" | "planned";

export type RoadmapItem = {
  title: string;
  description: string;
  status: RoadmapStatus;
  version?: string;
};

export const ROADMAP: RoadmapItem[] = [
  { title: "Analytics dashboard", description: "Overview, pageviews, referrers, UTM, countries, devices, browsers.", status: "shipped", version: "v0.9" },
  { title: "Live visitors", description: "Realtime feed of active sessions and events.", status: "shipped", version: "v0.9" },
  { title: "Sessions", description: "Session list, timeline, and visitor profiles.", status: "shipped", version: "v0.9" },
  { title: "Auto-tracking SDK", description: "Pageviews, clicks, forms, scroll, and SPA navigation out of the box.", status: "shipped", version: "v0.9" },
  { title: "Custom events + identify", description: "Track any event with typed properties. Identify users and groups.", status: "shipped", version: "v0.9" },
  { title: "Team workspaces", description: "Projects, environment keys, API keys, member roles.", status: "shipped", version: "v0.9" },

  { title: "Session Replay", description: "Pixel-perfect DOM playback with masked inputs and network timeline.", status: "in-progress", version: "v1.0" },
  { title: "Error Tracking", description: "JS errors, stack traces, source maps, and release grouping.", status: "in-progress", version: "v1.0" },

  { title: "Performance", description: "Core Web Vitals — LCP, CLS, INP, TTFB — per page and per route.", status: "planned", version: "v1.5" },
  { title: "Heatmaps", description: "Click, scroll depth, and mouse movement heatmaps.", status: "planned", version: "v1.5" },
  { title: "Funnels", description: "Multi-step conversion funnels with drop-off analysis.", status: "planned", version: "v1.5" },
  { title: "Network Monitoring", description: "Track fetch/XHR requests, latency, and failures.", status: "planned", version: "v1.5" },
  { title: "AI Insights", description: "Anomaly detection, weekly summaries, and plain-English root cause.", status: "planned", version: "v2.0" },
];

const STATUS: Record<
  RoadmapStatus,
  { label: string; icon: typeof CheckCircle2; chip: string; dot: string }
> = {
  shipped: {
    label: "Shipped",
    icon: CheckCircle2,
    chip: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
    dot: "bg-emerald-400",
  },
  "in-progress": {
    label: "In progress",
    icon: Loader2,
    chip: "border-amber-400/30 bg-amber-400/10 text-amber-300",
    dot: "bg-amber-400",
  },
  planned: {
    label: "Planned",
    icon: CircleDashed,
    chip: "border-white/15 bg-white/[0.04] text-muted-foreground",
    dot: "bg-white/40",
  },
};

function Column({ status, items }: { status: RoadmapStatus; items: RoadmapItem[] }) {
  const meta = STATUS[status];
  const Icon = meta.icon;
  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <span className={"size-1.5 rounded-full " + meta.dot} />
        <h3 className="text-[11px] font-mono uppercase tracking-[0.2em] text-foreground">
          {meta.label}
        </h3>
        <span className="text-[11px] font-mono text-muted">{items.length}</span>
      </div>
      <ul className="space-y-3">
        {items.map((item) => (
          <li
            key={item.title}
            className="rounded-xl border border-white/8 bg-white/[0.02] p-4 hover:border-white/15 transition-colors"
          >
            <div className="flex items-start gap-3">
              <Icon
                className={
                  "size-4 mt-0.5 shrink-0 " +
                  (status === "shipped"
                    ? "text-emerald-400"
                    : status === "in-progress"
                    ? "text-amber-400 animate-spin"
                    : "text-muted-foreground")
                }
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[14px] font-medium text-foreground">{item.title}</span>
                  {item.version && (
                    <span className={"inline-flex items-center rounded-full border px-1.5 py-0.5 text-[10px] font-mono " + meta.chip}>
                      {item.version}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[12.5px] text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RoadmapGrid({ items = ROADMAP }: { items?: RoadmapItem[] }) {
  const shipped = items.filter((i) => i.status === "shipped");
  const inProgress = items.filter((i) => i.status === "in-progress");
  const planned = items.filter((i) => i.status === "planned");
  return (
    <div className="grid gap-8 md:grid-cols-3">
      <Column status="shipped" items={shipped} />
      <Column status="in-progress" items={inProgress} />
      <Column status="planned" items={planned} />
    </div>
  );
}
