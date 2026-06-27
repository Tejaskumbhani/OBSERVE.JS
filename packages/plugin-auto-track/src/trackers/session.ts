import type { PluginContext } from "@observejs/browser";

/**
 * Emits session lifecycle events. We can't see the SDK's internal session
 * state directly, so we mirror it via the identity snapshot: every event the
 * SDK ships touches the session. Here we poll the identity once and watch for
 * session id changes (= a fresh session was rolled by inactivity).
 */
export function setupSessionTracker(ctx: PluginContext, sessionTimeoutMs: number): () => void {
  if (typeof window === "undefined") return () => {};

  const initial = ctx.getIdentity();
  let currentSid = initial.sessionId;
  let lastActivity = Date.now();
  let timeoutTimer: ReturnType<typeof setTimeout> | null = null;
  let resumed = false;

  // Initial: session started (or resumed, if hiddenAt was set)
  ctx.enqueue({
    type: "track",
    eventName: "$session_started",
    properties: {
      sessionId: currentSid,
      startedAt: initial.sessionStartedAt,
      visitorId: initial.visitorId,
    },
  });

  const scheduleTimeout = () => {
    if (timeoutTimer) clearTimeout(timeoutTimer);
    timeoutTimer = setTimeout(() => {
      ctx.enqueue({
        type: "track",
        eventName: "$session_timeout",
        properties: { sessionId: currentSid, inactiveMs: Date.now() - lastActivity },
      });
    }, sessionTimeoutMs + 1000);
  };

  const markActivity = () => {
    lastActivity = Date.now();
    scheduleTimeout();
    // Detect rolled session
    const snap = ctx.getIdentity();
    if (snap.sessionId !== currentSid) {
      ctx.enqueue({
        type: "track",
        eventName: "$session_ended",
        properties: { previousSessionId: currentSid },
      });
      currentSid = snap.sessionId;
      ctx.enqueue({
        type: "track",
        eventName: "$session_started",
        properties: { sessionId: currentSid, startedAt: snap.sessionStartedAt, reason: "rolled" },
      });
    }
  };

  const onVis = () => {
    if (document.visibilityState === "visible") {
      if (resumed) {
        ctx.enqueue({
          type: "track",
          eventName: "$session_resumed",
          properties: { sessionId: ctx.getIdentity().sessionId },
        });
      }
      resumed = true;
      markActivity();
    }
  };

  const onActivity = () => markActivity();

  scheduleTimeout();
  document.addEventListener("visibilitychange", onVis);
  window.addEventListener("click", onActivity, { passive: true });
  window.addEventListener("keydown", onActivity, { passive: true });
  window.addEventListener("scroll", onActivity, { passive: true });
  window.addEventListener("mousemove", onActivity, { passive: true });
  window.addEventListener("touchstart", onActivity, { passive: true });

  ctx.logger.debug("[auto-track] session tracker enabled");

  return () => {
    if (timeoutTimer) clearTimeout(timeoutTimer);
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("click", onActivity);
    window.removeEventListener("keydown", onActivity);
    window.removeEventListener("scroll", onActivity);
    window.removeEventListener("mousemove", onActivity);
    window.removeEventListener("touchstart", onActivity);
  };
}
