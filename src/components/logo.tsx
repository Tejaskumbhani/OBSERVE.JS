import type { SVGProps } from "react";

/**
 * Observe.js — brand mark.
 * A bold closed observation ring, a focus point at center,
 * and an event beacon (halo + core) captured at the top of the ring.
 * Bilaterally symmetric. Reads distinctly at 16px through app-icon sizes.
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
  const uid = "observe-mark";
  const stroke = gradient ? `url(#${uid}-g)` : "currentColor";
  const fill = gradient ? `url(#${uid}-g)` : "currentColor";
  const halo = gradient ? `url(#${uid}-h)` : "currentColor";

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
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="55%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
        <linearGradient id={`${uid}-h`} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C4B5FD" stopOpacity={gradient ? 0.5 : 0.35} />
          <stop offset="100%" stopColor="#818CF8" stopOpacity={gradient ? 0.35 : 0.25} />
        </linearGradient>
      </defs>

      {/* Outer orbit ring — thick gradient, small gap at top-right where the node sits */}
      <path
        d="M 23.778 8.222 A 11 11 0 1 0 24.5 9.02"
        fill="none"
        stroke={stroke}
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Orbiting node on the ring */}
      <circle cx="24.15" cy="7.85" r="2.9" fill={fill} />
      {/* Solid focus core */}
      <circle cx="16" cy="16" r="3.2" fill={fill} />
      {/* Halo kept for defs reuse */}
      <circle cx="0" cy="0" r="0" fill={halo} opacity="0" />
    </svg>
  );
}

/** Horizontal lockup: mark + "Observe.js" wordmark with violet `.js` accent. */
export function LogoLockup({
  size = 22,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2 font-semibold tracking-tight ${className ?? ""}`}>
      <LogoMark size={size} />
      <span className="text-[14px] text-foreground">
        Observe<span style={{ color: "#A78BFA" }}>.js</span>
      </span>
    </span>
  );
}

