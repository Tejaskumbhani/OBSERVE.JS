
-- ============================================================
-- Observe.js Phase 7 — Event Ingestion Platform tables
-- ============================================================

-- Event categories (shared enum across all future plugins)
DO $$ BEGIN
  CREATE TYPE public.event_category AS ENUM (
    'interaction', 'navigation', 'performance', 'network',
    'error', 'replay', 'heatmap', 'session', 'feature', 'system', 'custom'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Raw events table (extends current `events` — keep both for back-compat).
-- Designed to absorb every plugin's events through the shared contract.
CREATE TABLE IF NOT EXISTS public.raw_events (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id        text NOT NULL,                       -- client-supplied UUID (idempotency key)
  site_id         uuid NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  team_id         uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  environment     text NOT NULL DEFAULT 'production',
  schema_version  int  NOT NULL DEFAULT 1,
  sdk_name        text,
  sdk_version     text,
  api_version     text NOT NULL DEFAULT 'v1',

  event_type      text NOT NULL,                       -- e.g. "$click", "$page", "$exception"
  event_category  public.event_category NOT NULL DEFAULT 'custom',
  event_name      text NOT NULL,

  session_id      text NOT NULL,
  visitor_id      text NOT NULL,
  device_id       text NOT NULL,
  user_id         text,

  url             text,
  path            text,
  referrer        text,
  page_title      text,

  browser         text,
  browser_version text,
  os              text,
  os_version      text,
  device          text,
  language        text,
  timezone        text,

  country         text,                                -- placeholder (geo enrichment later)
  region          text,
  ip_hash         text,                                -- never the raw IP
  user_agent      text,

  level           text,                                -- "debug" | "info" | "warn" | "error" | "fatal"
  metadata        jsonb NOT NULL DEFAULT '{}'::jsonb,
  properties      jsonb NOT NULL DEFAULT '{}'::jsonb,

  event_ts        timestamptz NOT NULL,                -- client clock
  received_at     timestamptz NOT NULL DEFAULT now(),  -- server clock
  CONSTRAINT raw_events_event_dedup UNIQUE (site_id, event_id)
);
CREATE INDEX IF NOT EXISTS raw_events_site_ts_idx       ON public.raw_events (site_id, event_ts DESC);
CREATE INDEX IF NOT EXISTS raw_events_site_cat_ts_idx   ON public.raw_events (site_id, event_category, event_ts DESC);
CREATE INDEX IF NOT EXISTS raw_events_session_ts_idx    ON public.raw_events (session_id, event_ts DESC);
CREATE INDEX IF NOT EXISTS raw_events_visitor_ts_idx    ON public.raw_events (visitor_id, event_ts DESC);

GRANT SELECT ON public.raw_events TO authenticated;
GRANT ALL    ON public.raw_events TO service_role;
ALTER TABLE public.raw_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "raw_events_team_read" ON public.raw_events
  FOR SELECT TO authenticated
  USING (public.is_team_member(team_id, auth.uid()));

-- Dead-letter queue for events that fail validation/processing
CREATE TABLE IF NOT EXISTS public.ingestion_dlq (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id      uuid,
  reason       text NOT NULL,
  stage        text NOT NULL,                          -- "auth" | "validate" | "normalize" | "persist"
  payload      jsonb NOT NULL,
  error        jsonb,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ingestion_dlq_created_idx ON public.ingestion_dlq (created_at DESC);

GRANT ALL ON public.ingestion_dlq TO service_role;
ALTER TABLE public.ingestion_dlq ENABLE ROW LEVEL SECURITY;
-- No policies = no client access; service_role only.

-- Internal ingestion metrics (per minute, per site)
CREATE TABLE IF NOT EXISTS public.ingestion_metrics (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id      uuid REFERENCES public.sites(id) ON DELETE CASCADE,
  bucket_ts    timestamptz NOT NULL,                   -- truncated to minute
  received     int  NOT NULL DEFAULT 0,
  accepted     int  NOT NULL DEFAULT 0,
  rejected     int  NOT NULL DEFAULT 0,
  validation_errors int NOT NULL DEFAULT 0,
  duplicates   int  NOT NULL DEFAULT 0,
  avg_latency_ms numeric,
  created_at   timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ingestion_metrics_unique UNIQUE (site_id, bucket_ts)
);
GRANT SELECT ON public.ingestion_metrics TO authenticated;
GRANT ALL    ON public.ingestion_metrics TO service_role;
ALTER TABLE public.ingestion_metrics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ingestion_metrics_team_read" ON public.ingestion_metrics
  FOR SELECT TO authenticated
  USING (site_id IS NULL OR EXISTS (
    SELECT 1 FROM public.sites s
    WHERE s.id = ingestion_metrics.site_id
      AND public.is_team_member(s.team_id, auth.uid())
  ));

-- Analytics aggregates (separate from raw)
CREATE TABLE IF NOT EXISTS public.agg_daily_pageviews (
  site_id     uuid NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  day         date NOT NULL,
  path        text NOT NULL,
  views       int  NOT NULL DEFAULT 0,
  visitors    int  NOT NULL DEFAULT 0,
  PRIMARY KEY (site_id, day, path)
);
GRANT SELECT ON public.agg_daily_pageviews TO authenticated;
GRANT ALL    ON public.agg_daily_pageviews TO service_role;
ALTER TABLE public.agg_daily_pageviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "agg_daily_pageviews_team_read" ON public.agg_daily_pageviews
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.sites s
    WHERE s.id = agg_daily_pageviews.site_id
      AND public.is_team_member(s.team_id, auth.uid())
  ));

CREATE TABLE IF NOT EXISTS public.agg_daily_visitors (
  site_id     uuid NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  day         date NOT NULL,
  visitors    int  NOT NULL DEFAULT 0,
  sessions    int  NOT NULL DEFAULT 0,
  pageviews   int  NOT NULL DEFAULT 0,
  PRIMARY KEY (site_id, day)
);
GRANT SELECT ON public.agg_daily_visitors TO authenticated;
GRANT ALL    ON public.agg_daily_visitors TO service_role;
ALTER TABLE public.agg_daily_visitors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "agg_daily_visitors_team_read" ON public.agg_daily_visitors
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.sites s
    WHERE s.id = agg_daily_visitors.site_id
      AND public.is_team_member(s.team_id, auth.uid())
  ));
