import { createFileRoute, Link } from "@tanstack/react-router";
import { AdminShell } from "@/components/dashboard/admin-shell";
import { Search, Filter, Play } from "lucide-react";

export const Route = createFileRoute("/_authenticated/sessions")({
  ssr: false,
  component: SessionsPage,
});

function SessionsPage() {
  return (
    <AdminShell>
      <div className="space-y-5">
        <header className="flex items-end justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-[22px] font-semibold tracking-tight">Sessions</h1>
            <p className="text-[13px] text-muted">Every recorded user session in this project.</p>
          </div>
          <Link
            to="/replay"
            className="inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-[12.5px] font-medium shadow-[0_0_18px_rgba(99,102,241,0.35)]"
          >
            <Play className="size-3.5" /> Open replay
          </Link>
        </header>

        <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2">
          <Search className="size-3.5 text-muted" />
          <input
            placeholder="Search by URL, user, country, browser…"
            className="flex-1 bg-transparent outline-none text-[13px] placeholder:text-muted"
          />
          <button className="inline-flex items-center gap-1.5 text-[12px] text-muted hover:text-foreground">
            <Filter className="size-3.5" /> Filters
          </button>
        </div>

        <div className="rounded-xl border border-white/8 bg-white/[0.02] p-12 text-center">
          <h3 className="text-[15px] font-medium">No sessions yet</h3>
          <p className="mt-1 text-[13px] text-muted">
            Install the SDK to start recording sessions, errors, and user journeys.
          </p>
          <div className="mt-5 flex items-center justify-center gap-2">
            <Link
              to="/sdk"
              className="rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-[12.5px] font-medium"
            >
              Install SDK
            </Link>
            <Link
              to="/replay"
              className="rounded-md border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] px-3 py-1.5 text-[12.5px]"
            >
              View replay demo
            </Link>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
