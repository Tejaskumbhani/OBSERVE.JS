/**
 * @observejs Analytics Engine — public surface.
 *
 * The route handler imports `runIngestion`; the route handler for the
 * Dashboard API imports the read helpers below. Workers are wired
 * automatically when this module is first imported.
 */

import { registerAnalyticsWorker } from "./analytics-worker";

registerAnalyticsWorker();

export { eventBus, type ProcessedBatch, type BusTopic } from "./event-bus";
export { analyticsWorker, registerAnalyticsWorker } from "./analytics-worker";
export { upsertSessions } from "./session-engine";
export { upsertVisitors } from "./visitor-engine";
export { aggregatePageviews } from "./aggregation";
export * as reads from "./reads";
