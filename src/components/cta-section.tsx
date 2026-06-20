import { Link } from "@tanstack/react-router";

export function CtaSection({
  title = "Ready to stop guessing?",
  subtitle = "Join 2,000+ engineering teams seeing exactly what their users see.",
}: { title?: string; subtitle?: string }) {
  return (
    <section className="py-32 border-t border-border">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <h2 className="text-4xl font-bold tracking-tighter mb-6">{title}</h2>
        <p className="text-muted text-lg mb-10">{subtitle}</p>
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <Link
            to="/pricing"
            className="w-full sm:w-auto h-14 px-12 bg-foreground text-background font-bold rounded-lg hover:bg-primary transition-colors inline-flex items-center justify-center"
          >
            Deploy Observe.js Free
          </Link>
          <span className="text-muted font-mono text-sm">No credit card required.</span>
        </div>
      </div>
    </section>
  );
}
