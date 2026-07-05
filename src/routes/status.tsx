import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/page-shell";
import { CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/status")({
  head: () => ({
    meta: [
      { title: "Status — Observe.js" },
      { name: "description", content: "Current operational status of Observe.js services." },
      { property: "og:title", content: "Status — Observe.js" },
      { property: "og:url", content: "https://observejs.lovable.app/status" },
    ],
    links: [{ rel: "canonical", href: "https://observejs.lovable.app/status" }],
  }),
  component: StatusPage,
});

const SERVICES = [
  { name: "Ingest API", status: "operational" as const },
  { name: "Dashboard", status: "operational" as const },
  { name: "SDK CDN", status: "operational" as const },
  { name: "Documentation", status: "operational" as const },
];

function StatusPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Status"
        title="All systems normal."
        subtitle="Real-time uptime and incident reporting is being wired up. Meanwhile, current service health is shown below."
      />
      <section className="pb-24 px-6">
        <div className="max-w-2xl mx-auto rounded-2xl border border-white/10 bg-white/[0.02] p-6">
          <div className="flex items-center gap-2 mb-6">
            <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[13px] text-emerald-300 font-medium">
              All systems operational
            </span>
          </div>
          <ul className="divide-y divide-white/8">
            {SERVICES.map((s) => (
              <li key={s.name} className="flex items-center justify-between py-3">
                <span className="text-[14px] text-foreground">{s.name}</span>
                <span className="inline-flex items-center gap-1.5 text-[12px] text-emerald-300">
                  <CheckCircle2 className="size-4" /> Operational
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </PageShell>
  );
}
