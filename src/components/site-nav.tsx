import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Github, Menu, X } from "lucide-react";
import observeLogo from "@/assets/observejs-logo.png.asset.json";
import { BetaBadge } from "@/components/beta-badge";


const links = [
  { to: "/features", label: "Features" },
  { to: "/pricing", label: "Pricing" },
  { to: "/docs", label: "Docs" },
  { to: "/roadmap", label: "Roadmap" },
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
        <div className="flex items-center gap-4 sm:gap-6 min-w-0">
          <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="Observe.js home">
            <img
              src={observeLogo.url}
              alt="Observe.js"
              className="h-8 sm:h-9 w-auto drop-shadow-[0_0_12px_rgba(139,92,246,0.35)]"
            />
            <BetaBadge className="hidden md:inline-flex" />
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
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
            >
              <Github className="size-3.5" /> GitHub
            </a>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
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
        <div className="lg:hidden mx-auto max-w-5xl mt-2 rounded-2xl border border-white/10 bg-black/80 backdrop-blur-xl shadow-elevated">
          <div className="px-4 py-4 space-y-1">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-[14px] font-medium text-muted hover:text-foreground hover:bg-white/5"
                activeProps={{ className: "text-foreground bg-white/[0.06]" }}
                activeOptions={{ exact: true }}
              >
                {l.label}
              </Link>
            ))}
            <div className="pt-3 mt-3 border-t border-white/10 space-y-2">
              {isAuthed ? (
                <Link
                  to="/dashboard"
                  onClick={() => setOpen(false)}
                  className="block w-full text-center bg-white text-black px-4 py-2.5 rounded-full text-sm font-medium"
                >
                  Open dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/auth"
                    onClick={() => setOpen(false)}
                    className="block w-full text-center border border-white/10 bg-white/[0.03] px-4 py-2.5 rounded-full text-sm font-medium"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/auth"
                    search={{ mode: "signup" } as never}
                    onClick={() => setOpen(false)}
                    className="block w-full text-center bg-white text-black px-4 py-2.5 rounded-full text-sm font-medium"
                  >
                    Start free
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
