import type { ReactNode } from "react";
import { SiteNav } from "./site-nav";
import { SiteFooter } from "./site-footer";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <SiteNav />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
}: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <section className="relative pt-28 pb-20 px-6 border-b border-border overflow-hidden">
      {/* Layered backdrop matching landing hero */}
      <div className="absolute inset-0 -z-10 dot-grid opacity-60" />
      <div className="absolute inset-x-0 -top-40 -z-10 h-[420px] radial-fade">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,217,255,0.18),transparent_60%)]" />
      </div>
      <div className="absolute inset-0 -z-10 grid-lines opacity-40 radial-fade" />

      <div className="max-w-7xl mx-auto">
        {eyebrow && (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-surface/60 backdrop-blur-sm mb-6">
            <span className="size-1.5 rounded-full bg-primary animate-pulse-dot" />
            <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-muted">
              {eyebrow}
            </span>
          </div>
        )}
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-balance max-w-3xl bg-gradient-to-br from-foreground via-foreground to-foreground/60 bg-clip-text text-transparent">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-6 text-lg text-muted max-w-2xl text-pretty leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
