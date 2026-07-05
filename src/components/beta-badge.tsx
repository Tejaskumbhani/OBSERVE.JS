export function BetaBadge({
  version = "v0.9",
  className = "",
}: {
  version?: string;
  className?: string;
}) {
  return (
    <span
      className={
        "inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/[0.08] px-2 py-0.5 text-[10px] font-mono uppercase tracking-[0.18em] text-primary " +
        className
      }
    >
      <span className="size-1.5 rounded-full bg-primary animate-pulse" />
      Public Beta {version}
    </span>
  );
}
