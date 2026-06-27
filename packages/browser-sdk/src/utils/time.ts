export const now = () => Date.now();
export const iso = (ms: number = now()) => new Date(ms).toISOString();

export function timezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}
