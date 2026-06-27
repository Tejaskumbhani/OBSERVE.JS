/**
 * End-to-end ingestion pipeline.
 *
 * SDK → Ingestion API → [authenticate → validate → normalize → enqueue →
 *   worker(enrich → persist) → metrics] → storage
 *
 * The pipeline is a pure async function so it can run inline in the
 * route handler (current deployment) or, in a future phase, behind a
 * durable queue without changing the call site.
 */

import type { BaseEvent, IngestResponse } from "@observejs/types";
import { ingestRequestSchema, normalizeEvent, validateEvent } from "@observejs/shared";
import { authenticateRequest } from "./auth";
import { enrichEvent, readEdgeContext } from "./enrich";
import { persistWorker, recordMetrics, writeDeadLetter, type PersistJob } from "./storage";
import { InMemoryQueue } from "./queue";
import { eventBus } from "../analytics/event-bus";
// Side-effect import: registers the analytics worker as a bus subscriber.
import "../analytics";

const queue = new InMemoryQueue<PersistJob>({
  maxAttempts: 5,
  onDeadLetter: (msg, reason) =>
    writeDeadLetter("worker", reason, msg.payload, new Error(reason)),
});

export interface PipelineResult {
  status: number;
  body: IngestResponse | { error: string; code: string };
}

export async function runIngestion(request: Request): Promise<PipelineResult> {
  const startedAt = Date.now();

  // ---------- AUTH ----------
  const auth = await authenticateRequest(request);
  if (!auth.ok || !auth.project) {
    await recordMetrics({
      siteId: null, received: 0, accepted: 0, rejected: 1,
      duplicates: 0, validationErrors: 0, latencyMs: Date.now() - startedAt,
    });
    return {
      status: auth.code === "missing_key" ? 400 : auth.code === "project_disabled" ? 403 : 401,
      body: { error: auth.message ?? "auth failed", code: auth.code ?? "invalid_key" },
    };
  }
  const project = auth.project;

  // ---------- PARSE + VALIDATE ENVELOPE ----------
  let raw: string;
  try { raw = await request.text(); }
  catch { return { status: 400, body: { error: "invalid body", code: "payload_invalid" } }; }

  let envelope: { events?: unknown[]; batchId?: string };
  try { envelope = raw ? JSON.parse(raw) : {}; }
  catch { return { status: 400, body: { error: "invalid json", code: "payload_invalid" } }; }

  const parsedEnv = ingestRequestSchema.safeParse(envelope);
  if (!parsedEnv.success) {
    await recordMetrics({
      siteId: project.siteId, received: 0, accepted: 0, rejected: 1,
      duplicates: 0, validationErrors: 1, latencyMs: Date.now() - startedAt,
    });
    return {
      status: 400,
      body: { error: parsedEnv.error.issues[0]?.message ?? "invalid payload", code: "payload_invalid" },
    };
  }

  // ---------- PER-EVENT VALIDATE + NORMALIZE + ENRICH ----------
  const edgeCtx = readEdgeContext(request);
  const accepted: BaseEvent[] = [];
  const errors: NonNullable<IngestResponse["errors"]> = [];
  let validationErrors = 0;

  const envFromHeader = request.headers.get("x-observe-env") ?? undefined;

  for (let i = 0; i < parsedEnv.data.events.length; i++) {
    const candidate = parsedEnv.data.events[i] as unknown as BaseEvent;
    // Server-fill: project + environment so plugins can omit them safely.
    const filled: BaseEvent = {
      ...candidate,
      projectKey: project.trackingKey,
      workspaceId: project.teamId,
      environment: candidate.environment || envFromHeader || "production",
    };
    const result = validateEvent(filled);
    if (!result.valid || !result.event) {
      validationErrors++;
      errors.push({ index: i, code: result.code ?? "payload_invalid", message: result.message ?? "invalid" });
      continue;
    }
    accepted.push(normalizeEvent(result.event));
  }

  if (accepted.length === 0) {
    await recordMetrics({
      siteId: project.siteId, received: parsedEnv.data.events.length,
      accepted: 0, rejected: parsedEnv.data.events.length,
      duplicates: 0, validationErrors, latencyMs: Date.now() - startedAt,
    });
    return {
      status: 400,
      body: {
        accepted: 0, rejected: parsedEnv.data.events.length,
        duplicates: 0, batchId: envelope.batchId, errors,
      },
    };
  }

  // ---------- ENQUEUE ----------
  const enrichedAll = await Promise.all(accepted.map((e) => enrichEvent(e, edgeCtx)));
  const job: PersistJob = { siteId: project.siteId, teamId: project.teamId, events: enrichedAll };

  // Inline-process the single job; in a future phase this becomes
  // `queue.enqueue(job)` and a background worker drains the queue.
  queue.enqueue(job);
  const [msg] = queue.dequeueBatch(1);
  let duplicates = 0;
  let workerError: string | null = null;
  if (msg) {
    try {
      await persistWorker.handle(msg.payload, { attempt: msg.attempts, enqueuedAt: msg.enqueuedAt });
      queue.ack(msg.id);
      // Fan out to the internal event bus. Subscribers (Analytics
      // Worker today; Replay/Errors/Network workers later) run
      // independently and must not block ingestion.
      void eventBus.publishProcessed({
        siteId: msg.payload.siteId,
        teamId: msg.payload.teamId,
        events: msg.payload.events,
      });
    } catch (e) {
      workerError = (e as Error).message;
      await queue.nack(msg.id, { requeue: false, reason: workerError });
      await writeDeadLetter("persist", workerError, msg.payload, e);
    }
  }

  await recordMetrics({
    siteId: project.siteId,
    received: parsedEnv.data.events.length,
    accepted: workerError ? 0 : accepted.length,
    rejected: parsedEnv.data.events.length - accepted.length + (workerError ? accepted.length : 0),
    duplicates,
    validationErrors,
    latencyMs: Date.now() - startedAt,
  });

  if (workerError) {
    return { status: 500, body: { error: "persist failed", code: "internal_error" } };
  }

  return {
    status: errors.length ? 207 : 202,
    body: {
      accepted: accepted.length,
      rejected: parsedEnv.data.events.length - accepted.length,
      duplicates,
      batchId: envelope.batchId,
      ...(errors.length ? { errors } : {}),
    },
  };
}
