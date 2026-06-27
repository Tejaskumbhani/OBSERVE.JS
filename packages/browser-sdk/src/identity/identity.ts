import type { Identity } from "../types";
import { uuid } from "../utils/uuid";
import { now } from "../utils/time";
import { local, session } from "../utils/storage";

const K_VISITOR = "obs.vid";
const K_DEVICE = "obs.did";
const K_SESSION = "obs.sid";
const K_SESSION_TS = "obs.sid.ts";
const K_USER = "obs.uid";
const K_USER_TRAITS = "obs.utraits";
const K_GROUP = "obs.gid";
const K_GROUP_TRAITS = "obs.gtraits";

export class IdentityManager {
  private identity: Identity;

  constructor(private sessionTimeoutMs: number) {
    this.identity = this.bootstrap();
  }

  private bootstrap(): Identity {
    const visitorId = local.get(K_VISITOR) || uuid();
    local.set(K_VISITOR, visitorId);

    const deviceId = local.get(K_DEVICE) || uuid();
    local.set(K_DEVICE, deviceId);

    const userId = local.get(K_USER) || undefined;
    const userTraits = safeJSON<Record<string, unknown>>(local.get(K_USER_TRAITS));
    const groupId = local.get(K_GROUP) || undefined;
    const groupTraits = safeJSON<Record<string, unknown>>(local.get(K_GROUP_TRAITS));

    const { sessionId, sessionStartedAt } = this.rollSession();

    return { visitorId, deviceId, sessionId, sessionStartedAt, userId, userTraits, groupId, groupTraits };
  }

  /** Returns a (possibly new) session, rolling if the previous one expired. */
  private rollSession(): { sessionId: string; sessionStartedAt: number } {
    const prevId = session.get(K_SESSION);
    const prevTs = Number(session.get(K_SESSION_TS) || 0);
    const fresh = !prevId || now() - prevTs > this.sessionTimeoutMs;
    const id = fresh ? uuid() : prevId!;
    const ts = fresh ? now() : prevTs;
    session.set(K_SESSION, id);
    session.set(K_SESSION_TS, String(ts));
    return { sessionId: id, sessionStartedAt: ts };
  }

  /** Mark activity — extends the current session. Returns the active sessionId. */
  touch(): string {
    const prevId = session.get(K_SESSION);
    const prevTs = Number(session.get(K_SESSION_TS) || 0);
    if (!prevId || now() - prevTs > this.sessionTimeoutMs) {
      const fresh = uuid();
      const ts = now();
      session.set(K_SESSION, fresh);
      session.set(K_SESSION_TS, String(ts));
      this.identity.sessionId = fresh;
      this.identity.sessionStartedAt = ts;
    } else {
      session.set(K_SESSION_TS, String(now()));
    }
    return this.identity.sessionId;
  }

  get snapshot(): Identity {
    return { ...this.identity };
  }

  identify(userId: string, traits?: Record<string, unknown>): void {
    this.identity.userId = userId;
    local.set(K_USER, userId);
    if (traits) {
      this.identity.userTraits = { ...(this.identity.userTraits ?? {}), ...traits };
      local.set(K_USER_TRAITS, JSON.stringify(this.identity.userTraits));
    }
  }

  setUserProperties(traits: Record<string, unknown>): void {
    this.identity.userTraits = { ...(this.identity.userTraits ?? {}), ...traits };
    local.set(K_USER_TRAITS, JSON.stringify(this.identity.userTraits));
  }

  group(groupId: string, traits?: Record<string, unknown>): void {
    this.identity.groupId = groupId;
    local.set(K_GROUP, groupId);
    if (traits) {
      this.identity.groupTraits = { ...(this.identity.groupTraits ?? {}), ...traits };
      local.set(K_GROUP_TRAITS, JSON.stringify(this.identity.groupTraits));
    }
  }

  /** Clear identity but keep device (anonymous reset). New session is started. */
  reset(): void {
    local.del(K_USER);
    local.del(K_USER_TRAITS);
    local.del(K_GROUP);
    local.del(K_GROUP_TRAITS);
    const newVisitor = uuid();
    local.set(K_VISITOR, newVisitor);
    session.del(K_SESSION);
    session.del(K_SESSION_TS);
    this.identity = {
      visitorId: newVisitor,
      deviceId: this.identity.deviceId,
      ...this.rollSession(),
    };
  }
}

function safeJSON<T = unknown>(s: string | null): T | undefined {
  if (!s) return undefined;
  try {
    return JSON.parse(s) as T;
  } catch {
    return undefined;
  }
}
