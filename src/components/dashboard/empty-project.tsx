import { Link } from "@tanstack/react-router";
import { Boxes, Plus, Code2, Sparkles } from "lucide-react";

export function NoProjectSelected() {
  return (
    <div className="grid place-items-center min-h-[60vh]">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-5 grid place-items-center size-14 rounded-2xl border border-white/10 bg-white/[0.03]">
          <Boxes className="size-6 text-primary" />
        </div>
        <h1 className="text-[20px] font-semibold tracking-tight">No project selected</h1>
        <p className="mt-2 text-[13px] text-muted leading-relaxed">
          Analytics, sessions, and errors all live inside a project. Pick one from the project
          switcher above or create a new project to get started.
        </p>
        <div className="mt-6 flex items-center justify-center gap-2 flex-wrap">
          <Link
            to="/workspace/projects"
            className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] px-3 py-1.5 text-[12.5px] font-medium"
          >
            <Boxes className="size-3.5 text-primary" /> Select project
          </Link>
          <Link
            to="/onboarding"
            className="inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground hover:opacity-90 px-3 py-1.5 text-[12.5px] font-medium shadow-[0_0_20px_rgba(99,102,241,0.35)]"
          >
            <Plus className="size-3.5" /> Create project
          </Link>
          <Link
            to="/workspace/sdk"
            className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.02] hover:bg-white/[0.06] px-3 py-1.5 text-[12.5px] font-medium text-muted hover:text-foreground"
          >
            <Code2 className="size-3.5" /> Install SDK
          </Link>
        </div>
        <div className="mt-5 text-[11px] text-muted/70 inline-flex items-center gap-1.5">
          <Sparkles className="size-3 text-primary/70" />
          Tip: every analytics page requires an active project.
        </div>
      </div>
    </div>
  );
}

export function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <div className="grid place-items-center min-h-[60vh]">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.2em] text-muted">
          <span className="size-1.5 rounded-full bg-amber-400 animate-pulse" />
          Coming soon
        </div>
        <h1 className="text-[22px] font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-[13px] text-muted leading-relaxed">{description}</p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] px-3 py-1.5 text-[12.5px] font-medium"
        >
          ← Back to dashboard
        </Link>
      </div>
    </div>
  );
}
