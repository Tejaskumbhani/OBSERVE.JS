import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Github, Menu, X } from "lucide-react";

const links = [
  { to: "/features", label: "Features" },
  { to: "/integrations", label: "Integrations" },
  { to: "/pricing", label: "Pricing" },
  { to: "/docs", label: "Docs" },
  { to: "/about", label: "Company" },
] as const;

export function SiteNav() {
  const [isAuthed, setIsAuthed] = useState<boolean | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setIsAuthed(!!data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setIsAuthed(!!session);
    });
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      sub.subscription.unsubscribe();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <nav
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled || open
          ? "border-b border-border bg-background/80 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-10 min-w-0">
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight shrink-0">
            <span className="grid place-items-center size-7 rounded-md bg-gradient-to-br from-primary to-secondary text-primary-foreground">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeLinecap="round" />
              </svg>
            </span>
            <span className="text-[15px]">Observe<span className="text-muted">.js</span></span>
          </Link>
          <div className="hidden lg:flex gap-6 text-[13px] font-medium text-muted">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="hover:text-foreground transition-colors"
                activeProps={{ className: "text-foreground" }}
                activeOptions={{ exact: true }}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="hidden md:inline-flex items-center gap-2 text-[13px] font-medium text-muted hover:text-foreground px-3 py-2"
          >
            <Github className="size-4" /> GitHub
          </a>
          {isAuthed ? (
            <Link
              to="/dashboard"
              className="hidden sm:inline-flex bg-foreground text-background px-4 py-2 rounded-md text-[13px] font-semibold hover:opacity-90 transition-opacity"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/auth"
                className="hidden sm:inline-flex text-[13px] font-medium text-muted hover:text-foreground px-3 py-2"
              >
                Sign in
              </Link>
              <Link
                to="/auth"
                search={{ mode: "signup" } as never}
                className="hidden sm:inline-flex items-center gap-1.5 bg-foreground text-background px-3.5 py-2 rounded-md text-[13px] font-semibold hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                Start Free
                <span aria-hidden>→</span>
              </Link>
            </>
          )}
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center size-9 rounded-md border border-border bg-surface/60 text-foreground hover:bg-accent"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {/* Mobile panel */}
      {open && (
        <div className="lg:hidden border-t border-border bg-background/95 backdrop-blur-xl">
          <div className="px-4 sm:px-6 py-5 space-y-1">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="block px-3 py-3 rounded-md text-[15px] font-medium text-muted hover:text-foreground hover:bg-accent"
                activeProps={{ className: "text-foreground bg-accent" }}
                activeOptions={{ exact: true }}
              >
                {l.label}
              </Link>
            ))}
            <div className="pt-4 mt-3 border-t border-border space-y-2">
              {isAuthed ? (
                <Link
                  to="/dashboard"
                  onClick={() => setOpen(false)}
                  className="block w-full text-center bg-foreground text-background px-4 py-3 rounded-md text-sm font-semibold"
                >
                  Open dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/auth"
                    onClick={() => setOpen(false)}
                    className="block w-full text-center border border-border bg-surface/60 px-4 py-3 rounded-md text-sm font-medium"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/auth"
                    search={{ mode: "signup" } as never}
                    onClick={() => setOpen(false)}
                    className="block w-full text-center bg-foreground text-background px-4 py-3 rounded-md text-sm font-semibold"
                  >
                    Start free →
                  </Link>
                </>
              )}
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 px-4 py-3 text-sm text-muted hover:text-foreground"
              >
                <Github className="size-4" /> GitHub
              </a>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
