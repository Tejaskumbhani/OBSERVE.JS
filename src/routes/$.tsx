import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/page-shell";
import { ArrowLeft, Home, FileQuestion } from "lucide-react";

export const Route = createFileRoute("/$")({
  head: () => ({
    meta: [
      { title: "Page not found — Observe.js" },
      {
        name: "description",
        content: "The page you're looking for doesn't exist. Return to Observe.js home.",
      },
      { property: "og:title", content: "Page not found — Observe.js" },
      {
        property: "og:description",
        content: "The page you're looking for doesn't exist. Return to Observe.js home.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: NotFoundPage,
});

function NotFoundPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="404"
        title="Page not found"
        subtitle="The page you're looking for doesn't exist or has been moved."
      />

      <section className="pb-24 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              to="/"
              className="group flex items-center gap-3 rounded-xl border border-border bg-card p-5 hover:border-primary/50 transition-colors"
            >
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Home className="size-5" />
              </div>
              <div>
                <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                  Go home
                </p>
                <p className="text-xs text-muted-foreground">Back to landing page</p>
              </div>
            </Link>

            <Link
              to="/docs"
              className="group flex items-center gap-3 rounded-xl border border-border bg-card p-5 hover:border-primary/50 transition-colors"
            >
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <FileQuestion className="size-5" />
              </div>
              <div>
                <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                  Documentation
                </p>
                <p className="text-xs text-muted-foreground">Get started with the SDK</p>
              </div>
            </Link>

            <Link
              to="/roadmap"
              className="group flex items-center gap-3 rounded-xl border border-border bg-card p-5 hover:border-primary/50 transition-colors"
            >
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ArrowLeft className="size-5" />
              </div>
              <div>
                <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                  Roadmap
                </p>
                <p className="text-xs text-muted-foreground">See what's coming next</p>
              </div>
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
