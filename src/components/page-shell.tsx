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
    <section className="pt-24 pb-16 px-6 border-b border-border dot-grid">
      <div className="max-w-7xl mx-auto">
        {eyebrow && (
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-primary mb-4">
            {eyebrow}
          </div>
        )}
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-balance max-w-3xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-6 text-lg text-muted max-w-2xl text-pretty">{subtitle}</p>
        )}
      </div>
    </section>
  );
}
