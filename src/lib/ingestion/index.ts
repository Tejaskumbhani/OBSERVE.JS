/**
 * @observejs ingestion platform — public API.
 *
 * Re-exports the pieces a future replacement (e.g. a separate Workers
 * project, Lambda, or container) would consume. The route handler only
 * imports `runIngestion` from here.
 */

export { runIngestion } from "./pipeline";
export { authenticateRequest } from "./auth";
export { enrichEvent, readEdgeContext } from "./enrich";
export { persistWorker, writeDeadLetter, recordMetrics } from "./storage";
export { InMemoryQueue } from "./queue";
export type { EnrichedEvent, EnrichmentContext } from "./enrich";
export type { PersistJob } from "./storage";
