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
    <nav className="sticky top-0 z-50 pt-4 sm:pt-6 px-3 sm:px-6">
      <div
        className={`mx-auto max-w-5xl flex items-center justify-between gap-3 h-12 px-3 sm:px-4 rounded-full transition-all duration-300 ${
          scrolled || open
            ? "bg-black/60 backdrop-blur-xl border border-white/10 shadow-elevated"
            : "bg-white/[0.02] border border-white/10 backdrop-blur-md"
        }`}
      >
        <div className="flex items-center gap-6 sm:gap-8 min-w-0">
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight shrink-0">
            <span className="grid place-items-center size-5 rounded-[5px] bg-primary shadow-[0_0_15px_rgba(99,102,241,0.55)]">
              <svg viewBox="0 0 24 24" className="size-3 text-white" fill="none" stroke="currentColor" strokeWidth="3">
                <circle cx="12" cy="12" r="3" />
              </svg>
            </span>
            <span className="text-[14px] text-foreground">Observe<span className="text-muted">.js</span></span>
          </Link>
          <div className="hidden lg:flex gap-6 text-[12px] font-medium text-muted">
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
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="hidden md:inline-flex items-center justify-center size-7 text-muted hover:text-foreground transition-colors"
          >
            <Github className="size-4" />
          </a>
          {isAuthed ? (
            <Link
              to="/dashboard"
              className="hidden sm:inline-flex items-center bg-white text-black px-3 py-1.5 rounded-full text-[12px] font-medium hover:bg-zinc-200 transition-colors shadow-sm"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/auth"
                className="hidden sm:inline-flex text-[12px] font-medium text-muted hover:text-foreground transition-colors px-2"
              >
                Sign in
              </Link>
              <Link
                to="/auth"
                search={{ mode: "signup" } as never}
                className="hidden sm:inline-flex items-center bg-white text-black px-3 py-1.5 rounded-full text-[12px] font-medium hover:bg-zinc-200 transition-colors shadow-sm"
              >
                Start free
              </Link>
            </>
          )}
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center size-8 rounded-full border border-white/10 bg-white/[0.03] text-foreground hover:bg-white/[0.08]"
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
