import { Link } from "@tanstack/react-router";

const cols = [
  {
    title: "Product",
    links: [
      { to: "/features", label: "Features" },
      { to: "/pricing", label: "Pricing" },
      { to: "/pricing", label: "Enterprise" },
      { to: "/docs", label: "Docs" },
      { to: "/integrations", label: "Integrations" },
      { to: "/", label: "Roadmap" },
      { to: "/", label: "Changelog" },
    ],
  },
  {
    title: "Developers",
    links: [
      { to: "/docs", label: "SDK" },
      { to: "/docs", label: "API" },
      { to: "/", label: "GitHub", external: true },
      { to: "/", label: "Status" },
      { to: "/contact", label: "Support" },
    ],
  },
  {
    title: "Company",
    links: [
      { to: "/", label: "Blog" },
      { to: "/about", label: "About" },
      { to: "/", label: "Privacy" },
      { to: "/", label: "Terms" },
      { to: "/", label: "Careers" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-2 md:grid-cols-5 gap-10">
        <div className="col-span-2">
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="grid place-items-center size-7 rounded-md bg-gradient-to-br from-primary to-secondary text-primary-foreground">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeLinecap="round" />
              </svg>
            </span>
            Observe<span className="text-muted">.js</span>
          </Link>
          <p className="text-sm text-muted mt-5 max-w-xs leading-relaxed">
            Front-end observability for engineering teams who ship to real users.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-muted">
            <span className="size-2 rounded-full bg-success" />
            All systems normal
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] mb-5 text-foreground">
              {c.title}
            </h4>
            <ul className="text-sm text-muted space-y-3">
              {c.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="hover:text-foreground transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
          <p>© {new Date().getFullYear()} Observe.js Inc. All rights reserved.</p>
          <p className="font-mono">SOC 2 · GDPR · HIPAA-ready</p>
        </div>
      </div>
    </footer>
  );
}
