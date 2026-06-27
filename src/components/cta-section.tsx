import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export function CtaSection({
  title = "Ready to stop guessing?",
  subtitle = "Join 2,000+ engineering teams seeing exactly what their users see.",
}: { title?: string; subtitle?: string }) {
  return (
    <section className="relative py-32 border-t border-border overflow-hidden">
      <div className="absolute inset-0 -z-10 dot-grid opacity-40" />
      <div className="absolute inset-x-0 top-0 -z-10 h-[300px] radial-fade">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,217,255,0.15),transparent_60%)]" />
      </div>
      <div className="max-w-4xl mx-auto px-6 text-center">
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 text-balance bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent">
          {title}
        </h2>
        <p className="text-muted text-lg mb-10 text-pretty">{subtitle}</p>
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <Link
            to="/pricing"
            className="group inline-flex items-center gap-2 h-12 px-7 bg-foreground text-background font-semibold rounded-md hover:bg-primary hover:text-primary-foreground transition-colors shadow-glow"
          >
            Deploy Observe.js Free
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            to="/docs"
            className="inline-flex items-center gap-2 h-12 px-6 border border-border bg-surface/60 backdrop-blur-sm font-medium text-sm rounded-md hover:bg-accent transition-colors"
          >
            Read the docs
          </Link>
        </div>
        <p className="mt-6 text-xs font-mono uppercase tracking-[0.18em] text-muted">
          No credit card required · 2 KB SDK · 14-day Pro trial
        </p>
      </div>
    </section>
  );
}
