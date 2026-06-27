import { type ButtonHTMLAttributes, type InputHTMLAttributes, forwardRef } from "react";
import { Loader2 } from "lucide-react";

/* -------- Field (input + label) -------- */

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: React.ReactNode;
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, hint, id, className = "", ...rest },
  ref,
) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-[12px] font-medium text-foreground/85">
          {label}
        </label>
        {hint}
      </div>
      <input
        ref={ref}
        id={id}
        className={
          "w-full h-11 rounded-lg border border-white/10 bg-white/[0.025] px-3.5 text-[14px] text-foreground placeholder:text-muted/70 " +
          "transition-all duration-150 outline-none " +
          "hover:bg-white/[0.04] hover:border-white/15 " +
          "focus:border-primary/60 focus:bg-white/[0.04] focus:ring-3 focus:ring-primary/20 " +
          "disabled:opacity-50 disabled:cursor-not-allowed " +
          className
        }
        {...rest}
      />
    </div>
  );
});

/* -------- Primary submit button -------- */

interface PrimaryProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
}

export function PrimaryButton({ loading, children, className = "", disabled, ...rest }: PrimaryProps) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={
        "group relative w-full h-11 rounded-lg overflow-hidden " +
        "bg-gradient-to-b from-primary to-[#4f46e5] text-primary-foreground " +
        "shadow-[0_1px_0_0_rgba(255,255,255,0.18)_inset,0_8px_24px_-8px_rgba(99,102,241,0.6)] " +
        "text-[13.5px] font-semibold tracking-tight " +
        "transition-all duration-150 " +
        "hover:brightness-110 hover:shadow-[0_1px_0_0_rgba(255,255,255,0.22)_inset,0_10px_28px_-8px_rgba(99,102,241,0.7)] " +
        "active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed " +
        className
      }
    >
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {loading && <Loader2 className="size-4 animate-spin" />}
        {children}
      </span>
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/30" />
    </button>
  );
}

/* -------- Secondary / OAuth button -------- */

export function OAuthButton({
  icon,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: React.ReactNode }) {
  return (
    <button
      {...rest}
      className={
        "group relative h-11 w-full rounded-lg border border-white/10 bg-white/[0.025] " +
        "text-[13.5px] font-medium text-foreground/90 " +
        "transition-all duration-150 " +
        "hover:bg-white/[0.05] hover:border-white/20 active:scale-[0.99] " +
        "disabled:opacity-50 disabled:cursor-not-allowed " +
        "inline-flex items-center justify-center gap-2.5"
      }
    >
      {icon}
      {children}
    </button>
  );
}

/* -------- Divider with label -------- */

export function Divider({ label }: { label: string }) {
  return (
    <div className="relative my-5 flex items-center">
      <div className="flex-1 h-px bg-white/8" />
      <span className="px-3 text-[10px] uppercase tracking-[0.18em] text-muted font-mono">
        {label}
      </span>
      <div className="flex-1 h-px bg-white/8" />
    </div>
  );
}

/* -------- Inline alerts -------- */

export function Alert({
  tone,
  children,
}: {
  tone: "error" | "success" | "info";
  children: React.ReactNode;
}) {
  const tones = {
    error: "border-destructive/40 bg-destructive/10 text-destructive",
    success: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
    info: "border-primary/30 bg-primary/10 text-foreground",
  } as const;
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={`rounded-lg border px-3.5 py-2.5 text-[13px] leading-snug ${tones[tone]}`}
    >
      {children}
    </div>
  );
}

/* -------- Provider icons -------- */

export function GoogleIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.4-1.66 4.1-5.5 4.1-3.32 0-6.02-2.74-6.02-6.12S8.68 5.96 12 5.96c1.88 0 3.14.8 3.86 1.48l2.64-2.54C16.86 3.36 14.66 2.4 12 2.4 6.74 2.4 2.5 6.66 2.5 12s4.24 9.6 9.5 9.6c5.48 0 9.12-3.86 9.12-9.28 0-.62-.06-1.1-.14-1.56H12z" />
    </svg>
  );
}

export function GithubIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .5C5.65.5.5 5.66.5 12.03c0 5.1 3.29 9.41 7.86 10.94.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.87-1.54-3.87-1.54-.52-1.34-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.18-3.1-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 015.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.18 1.84 1.18 3.1 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.8.55A11.52 11.52 0 0023.5 12.03C23.5 5.66 18.35.5 12 .5z" />
    </svg>
  );
}
