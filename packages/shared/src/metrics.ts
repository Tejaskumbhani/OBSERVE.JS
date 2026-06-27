/**
 * @observejs/shared — Canonical metric definitions.
 *
 * Every dashboard widget, API endpoint, and worker computes the SAME
 * metric the same way by referencing one of these IDs. This is the
 * single source of truth so "bounce rate" never has two definitions.
 */

export type MetricUnit =
  | "count"
  | "ratio"      // 0..1
  | "percent"   // 0..100
  | "seconds"
  | "milliseconds";

export interface MetricDef {
  id: string;
  label: string;
  unit: MetricUnit;
  description: string;
  /** Higher is better, lower is better, or neutral. */
  goal: "up" | "down" | "neutral";
}

export const METRICS = {
  visitors: {
    id: "visitors",
    label: "Visitors",
    unit: "count",
    description: "Distinct visitor_id values seen in the range.",
    goal: "up",
  },
  new_visitors: {
    id: "new_visitors",
    label: "New visitors",
    unit: "count",
    description: "Visitors whose first_seen falls inside the range.",
    goal: "up",
  },
  returning_visitors: {
    id: "returning_visitors",
    label: "Returning visitors",
    unit: "count",
    description: "Visitors seen in the range whose first_seen is older.",
    goal: "up",
  },
  sessions: {
    id: "sessions",
    label: "Sessions",
    unit: "count",
    description: "Distinct session_id values in the range.",
    goal: "up",
  },
  pageviews: {
    id: "pageviews",
    label: "Page views",
    unit: "count",
    description: "Count of navigation events in the range.",
    goal: "up",
  },
  bounce_rate: {
    id: "bounce_rate",
    label: "Bounce rate",
    unit: "percent",
    description: "Sessions with ≤1 pageview / total sessions × 100.",
    goal: "down",
  },
  avg_session_duration: {
    id: "avg_session_duration",
    label: "Avg session duration",
    unit: "seconds",
    description: "Mean of session duration_sec across sessions in range.",
    goal: "up",
  },
  pages_per_session: {
    id: "pages_per_session",
    label: "Pages / session",
    unit: "count",
    description: "Total pageviews / total sessions.",
    goal: "up",
  },
  avg_time_on_page: {
    id: "avg_time_on_page",
    label: "Avg time on page",
    unit: "seconds",
    description: "Mean dwell time across consecutive pageviews per session.",
    goal: "up",
  },
  conversion_rate: {
    id: "conversion_rate",
    label: "Conversion rate",
    unit: "percent",
    description: "Placeholder — populated when funnels ship.",
    goal: "up",
  },
  error_rate: {
    id: "error_rate",
    label: "Error rate",
    unit: "percent",
    description: "Placeholder — populated when the errors plugin ships.",
    goal: "down",
  },
  network_error_rate: {
    id: "network_error_rate",
    label: "Network error rate",
    unit: "percent",
    description: "Placeholder — populated when the network plugin ships.",
    goal: "down",
  },
} as const satisfies Record<string, MetricDef>;

export type MetricId = keyof typeof METRICS;

export function bounceRate(sessions: number, bounced: number): number {
  if (!sessions) return 0;
  return Math.round((bounced / sessions) * 1000) / 10;
}
export function pagesPerSession(pageviews: number, sessions: number): number {
  if (!sessions) return 0;
  return Math.round((pageviews / sessions) * 100) / 100;
}
export function avg(numerator: number, denominator: number): number {
  if (!denominator) return 0;
  return Math.round((numerator / denominator) * 100) / 100;
}
