import { Link } from "@tanstack/react-router";

const links = [
  { to: "/features", label: "Features" },
  { to: "/integrations", label: "Integrations" },
  { to: "/pricing", label: "Pricing" },
  { to: "/docs", label: "Docs" },
] as const;

export function SiteNav() {
  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="font-mono font-bold tracking-tighter text-xl text-primary">
            OBSERVE.JS
          </Link>
          <div className="hidden md:flex gap-6 text-sm font-medium text-muted">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="hover:text-foreground transition-colors"
                activeProps={{ className: "text-foreground" }}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/contact" className="text-sm font-medium text-muted hover:text-foreground hidden sm:inline">
            Contact
          </Link>
          <Link
            to="/dashboard"
            className="text-sm font-medium text-muted hover:text-foreground hidden sm:inline"
          >
            Dashboard
          </Link>
          <Link
            to="/pricing"
            className="bg-foreground text-background px-4 py-2 rounded-md text-sm font-semibold hover:bg-primary transition-colors"
          >
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  );
}
