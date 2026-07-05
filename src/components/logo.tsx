import type { SVGProps } from "react";

/**
 * Observe.js — "Pulse O" mark.
 * A ring broken at the top-right by an ECG-style pulse line —
 * a literal, observed event escaping the loop.
 */
export function LogoMark({
  size = 20,
  gradient = true,
  className,
  ...props
}: {
  size?: number;
  gradient?: boolean;
  className?: string;
} & Omit<SVGProps<SVGSVGElement>, "className">) {
  const uid = "observe-pulse";
  const stroke = gradient ? `url(#${uid}-g)` : "currentColor";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Observe.js"
      className={className}
      {...props}
    >
      <defs>
        <linearGradient id={`${uid}-g`} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="55%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#A78BFA" />
        </linearGradient>
      </defs>

      {/* Ring with a gap at ~1 o'clock */}
      <path
        d="M22.8 6.4 A11 11 0 1 0 26.4 12.5"
        stroke={stroke}
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Pulse line escaping the gap */}
      <path
        d="M22.6 6.6 L24.6 6.6 L26.0 3.2 L27.6 9.6 L29.0 6.6 L31 6.6"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(-2 2)"
      />

      {/* Signal node at the ring break */}
      <circle cx="22.9" cy="8.5" r="1.7" fill={stroke} />
    </svg>
  );
}

/** Horizontal lockup: mark + "Observe.js" wordmark with violet `.js` accent. */
export function LogoLockup({
  size = 20,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2 font-semibold tracking-tight ${className ?? ""}`}>
      <LogoMark size={size} />
      <span className="text-[14px] text-foreground">
        Observe<span style={{ color: "#8B5CF6" }}>.js</span>
      </span>
    </span>
  );
}
