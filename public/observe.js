/* Observe.js tracking SDK */
(function () {
  "use strict";

  const DEFAULT_ENDPOINT = "https://observejs.lovable.app/api/public/ingest";
  const FLUSH_INTERVAL_MS = 5000;
  const MAX_BATCH_SIZE = 50;
  const RETRIES = 3;

  const siteId = window.__OBSERVE_ID || "";
  const endpoint = window.__OBSERVE_ENDPOINT || DEFAULT_ENDPOINT;
  const sessionId = (window.__OBSERVE_SESSION_ID || generateId());

  const queue = [];
  let flushTimer = null;
  let pageviewSent = false;
  let enabled = true;

  function generateId() {
    return "obs_" + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  }

  function now() {
    return new Date().toISOString();
  }

  function getPath() {
    return window.location.pathname + window.location.search;
  }

  function getElementSelector(el) {
    if (!el || !el.tagName) return "";
    const tag = el.tagName.toLowerCase();
    const id = el.id ? "#" + el.id : "";
    const classes = Array.from(el.classList)
      .filter((c) => !c.startsWith("observe"))
      .join(".");
    return tag + id + (classes ? "." + classes : "");
  }

  function pushEvent(type, payload) {
    if (!enabled || !siteId) return;
    queue.push({
      type,
      site_id: siteId,
      external_session_id: sessionId,
      timestamp: now(),
      path: getPath(),
      ...payload,
    });
    if (queue.length >= MAX_BATCH_SIZE) {
      flush();
    } else {
      scheduleFlush();
    }
  }

  function scheduleFlush() {
    if (flushTimer) return;
    flushTimer = window.setTimeout(() => {
      flushTimer = null;
      flush();
    }, FLUSH_INTERVAL_MS);
  }

  function flush() {
    if (!queue.length) return;
    const batch = queue.splice(0, queue.length);
    send(batch, RETRIES);
  }

  function send(batch, retriesLeft) {
    const body = JSON.stringify({ events: batch });
    const url = endpoint + "?key=" + encodeURIComponent(siteId);

    const onFailure = () => {
      if (retriesLeft > 0) {
        window.setTimeout(() => send(batch, retriesLeft - 1), 1000 * (RETRIES - retriesLeft + 1));
      } else {
        // drop silently after retries
      }
    };

    try {
      if (navigator.sendBeacon && batch.length === 1) {
        navigator.sendBeacon(url, body);
        return;
      }
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      }).then((res) => {
        if (!res.ok) onFailure();
      }).catch(onFailure);
    } catch (e) {
      onFailure();
    }
  }

  // Event capture
  function sendPageview() {
    if (pageviewSent) return;
    pageviewSent = true;
    pushEvent("pageview", {
      data: {
        title: document.title,
        referrer: document.referrer,
        viewport: `${window.innerWidth}x${window.innerHeight}`,
      },
    });
  }

  function sendClick(e) {
    const el = e.target;
    if (!el) return;
    pushEvent("click", {
      element: getElementSelector(el),
      data: { text: (el.innerText || "").slice(0, 200) },
    });
  }

  function sendFormSubmit(e) {
    const el = e.target;
    if (!el) return;
    pushEvent("form_submit", {
      element: getElementSelector(el),
      data: { action: el.action || "", method: el.method || "" },
    });
  }

  function sendError(msg, url, line, col, err) {
    pushEvent("error", {
      data: {
        message: msg,
        source: url,
        line,
        column: col,
        stack: err && err.stack ? err.stack : undefined,
      },
    });
  }

  // Network capture
  function patchFetch() {
    const original = window.fetch;
    window.fetch = function (...args) {
      const start = performance.now();
      const [input, init] = args;
      const url = typeof input === "string" ? input : input.url;
      const method = (init && init.method) || "GET";
      return original.apply(this, args)
        .then((res) => {
          const duration = Math.round(performance.now() - start);
          pushEvent("network", {
            data: {
              url: url.slice(0, 500),
              method,
              status: res.status,
              duration,
              type: "fetch",
            },
          });
          return res;
        })
        .catch((err) => {
          const duration = Math.round(performance.now() - start);
          pushEvent("network", {
            data: {
              url: url.slice(0, 500),
              method,
              duration,
              failed: true,
              error: err && err.message ? err.message : "fetch failed",
              type: "fetch",
            },
          });
          throw err;
        });
    };
  }

  function patchXHR() {
    const OriginalXHR = window.XMLHttpRequest;
    function PatchedXHR() {
      const xhr = new OriginalXHR();
      const open = xhr.open;
      const send = xhr.send;
      let method = "GET";
      let url = "";
      let start = 0;
      xhr.open = function (m, u) {
        method = m;
        url = u;
        return open.apply(this, arguments);
      };
      xhr.send = function () {
        start = performance.now();
        return send.apply(this, arguments);
      };
      xhr.addEventListener("loadend", () => {
        const duration = Math.round(performance.now() - start);
        pushEvent("network", {
          data: {
            url: url.slice(0, 500),
            method,
            status: xhr.status,
            duration,
            type: "xhr",
          },
        });
      });
      return xhr;
    }
    PatchedXHR.prototype = OriginalXHR.prototype;
    window.XMLHttpRequest = PatchedXHR;
  }

  // Public API
  window.observe = {
    track: (eventName, data) => {
      pushEvent("custom", { data: { name: eventName, ...data } });
    },
    identify: (id) => {
      window.__OBSERVE_SESSION_ID = id;
    },
    disable: () => {
      enabled = false;
    },
    enable: () => {
      enabled = true;
    },
    flush: () => {
      flush();
    },
  };

  // Initialize
  document.addEventListener("click", sendClick, true);
  document.addEventListener("submit", sendFormSubmit, true);
  window.addEventListener("error", (e) => {
    sendError(e.message, e.filename, e.lineno, e.colno, e.error);
  });
  window.addEventListener("unhandledrejection", (e) => {
    const reason = e.reason;
    const message = reason && reason.message ? reason.message : String(reason);
    pushEvent("error", { data: { message, type: "unhandledrejection", stack: reason && reason.stack } });
  });

  patchFetch();
  patchXHR();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", sendPageview);
  } else {
    sendPageview();
  }

  window.addEventListener("beforeunload", () => flush());
  window.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush();
  });

  // History-based SPA navigation
  if (window.history) {
    const pushState = window.history.pushState;
    const replaceState = window.history.replaceState;
    window.history.pushState = function (...args) {
      pageviewSent = false;
      const result = pushState.apply(this, args);
      window.setTimeout(sendPageview, 50);
      return result;
    };
    window.history.replaceState = function (...args) {
      pageviewSent = false;
      const result = replaceState.apply(this, args);
      window.setTimeout(sendPageview, 50);
      return result;
    };
    window.addEventListener("popstate", () => {
      pageviewSent = false;
      window.setTimeout(sendPageview, 50);
    });
  }
})();
