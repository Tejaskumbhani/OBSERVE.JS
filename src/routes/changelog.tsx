import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/page-shell";
import { Check } from "lucide-react";

export const Route = createFileRoute("/changelog")({
  head: () => ({
    meta: [
      { title: "Changelog — Observe.js" },
      {
        name: "description",
        content:
          "What's new in Observe.js. Follow along as we ship analytics, sessions, replay, errors, and more.",
      },
      { property: "og:title", content: "Changelog — Observe.js" },
      {
        property: "og:description",
        content: "Release notes and product updates for Observe.js.",
      },
      { property: "og:url", content: "https://observejs.lovable.app/changelog" },
    ],
    links: [{ rel: "canonical", href: "https://observejs.lovable.app/changelog" }],
  }),
  component: ChangelogPage,
});

type Release = {
  version: string;
  date: string;
  title: string;
  tag?: "Public Beta" | "Preview" | "Stable";
  highlights: string[];
};

const RELEASES: Release[] = [
  {
    version: "v0.9",
    date: "Public Beta",
    title: "Observe.js is now in public beta.",
    tag: "Public Beta",
    highlights: [
      "Analytics dashboard — overview, pageviews, referrers, UTM, countries, devices, browsers.",
      "Live visitors feed with realtime active sessions.",
      "Sessions list, session details, timeline, and visitor profiles.",
      "Auto-tracking SDK: pageviews, clicks, forms, scroll, SPA navigation.",
      "Custom events, identify(), groups, and global context.",
      "Team workspaces with projects, environment keys, and API keys.",
      "Framework guides for React, Next.js, Vue, and vanilla JavaScript.",
      "Public roadmap page.",
    ],
  },
];

function ChangelogPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Changelog"
        title="Every release, one page."
        subtitle="Follow along as Observe.js evolves from a focused analytics core into a full observability platform."
      />
      <section className="pb-24 px-6">
        <div className="max-w-3xl mx-auto space-y-10">
          {RELEASES.map((r) => (
            <article
              key={r.version}
              className="rounded-2xl border border-white/10 bg-white/[0.02] p-8"
            >
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-mono text-lg font-semibold text-foreground">{r.version}</span>
                <span className="text-[12px] font-mono text-muted">{r.date}</span>
                {r.tag && (
                  <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest text-primary">
                    {r.tag}
                  </span>
                )}
              </div>
              <h2 className="mt-3 text-xl font-semibold tracking-tight text-foreground">
                {r.title}
              </h2>
              <ul className="mt-6 space-y-2.5">
                {r.highlights.map((h) => (
                  <li key={h} className="flex gap-3 text-[14px] text-muted-foreground">
                    <Check className="size-4 text-emerald-400 mt-0.5 shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
