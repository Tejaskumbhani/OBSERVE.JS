import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Github } from "lucide-react";

const links = [
  { to: "/features", label: "Features" },
  { to: "/integrations", label: "Solutions" },
  { to: "/integrations", label: "Integrations" },
  { to: "/pricing", label: "Pricing" },
  { to: "/pricing", label: "Enterprise" },
  { to: "/docs", label: "Docs" },
] as const;

export function SiteNav() {
  const [isAuthed, setIsAuthed] = useState<boolean | null>(null);
  const [scrolled, setScrolled] = useState(false);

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

  return (
    <nav
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-border bg-background/70 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-10">
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="grid place-items-center size-7 rounded-md bg-gradient-to-br from-primary to-secondary text-primary-foreground">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeLinecap="round" />
              </svg>
            </span>
            <span className="text-[15px]">Observe<span className="text-muted">.js</span></span>
          </Link>
          <div className="hidden lg:flex gap-6 text-[13px] font-medium text-muted">
            {links.map((l, i) => (
              <Link
                key={`${l.to}-${i}`}
                to={l.to}
                className="hover:text-foreground transition-colors"
                activeProps={{ className: "text-foreground" }}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-2 text-[13px] font-medium text-muted hover:text-foreground px-3 py-2"
          >
            <Github className="size-4" /> GitHub
          </a>
          {isAuthed ? (
            <Link
              to="/dashboard"
              className="bg-foreground text-background px-4 py-2 rounded-md text-[13px] font-semibold hover:opacity-90 transition-opacity"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/auth"
                className="text-[13px] font-medium text-muted hover:text-foreground px-3 py-2"
              >
                Sign in
              </Link>
              <Link
                to="/auth"
                search={{ mode: "signup" } as never}
                className="inline-flex items-center gap-1.5 bg-foreground text-background px-3.5 py-2 rounded-md text-[13px] font-semibold hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                Start Free
                <span aria-hidden>→</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
