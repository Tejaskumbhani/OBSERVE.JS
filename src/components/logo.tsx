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

      {/* Ring with a gap at ~1-2 o'clock */}
      <path
        d="M21.6 5.2 A11.5 11.5 0 1 0 27.2 13.8"
        stroke={stroke}
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* ECG pulse escaping the gap */}
      <path
        d="M21.4 5.6 L23.4 5.6 L24.6 2.2 L26.4 9.0 L27.6 5.6 L30.5 5.6"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Signal node where the pulse leaves the ring */}
      <circle cx="21.4" cy="5.6" r="1.6" fill={stroke} />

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
