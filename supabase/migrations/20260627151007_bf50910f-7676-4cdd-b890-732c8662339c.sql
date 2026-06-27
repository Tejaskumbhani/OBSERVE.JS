
-- analytics_sessions
CREATE TABLE IF NOT EXISTS public.analytics_sessions (
  site_id uuid NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  session_id text NOT NULL,
  visitor_id text NOT NULL,
  started_at timestamptz NOT NULL,
  last_event_at timestamptz NOT NULL,
  ended_at timestamptz,
  duration_sec integer NOT NULL DEFAULT 0,
  pageviews integer NOT NULL DEFAULT 0,
  events_count integer NOT NULL DEFAULT 0,
  entry_path text,
  exit_path text,
  referrer text,
  referrer_host text,
  source_type text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_term text,
  utm_content text,
  country text,
  region text,
  language text,
  timezone text,
  device text,
  browser text,
  browser_version text,
  os text,
  is_bounce boolean NOT NULL DEFAULT true,
  is_returning boolean NOT NULL DEFAULT false,
  PRIMARY KEY (site_id, session_id)
);
CREATE INDEX IF NOT EXISTS analytics_sessions_site_started_idx ON public.analytics_sessions(site_id, started_at DESC);
CREATE INDEX IF NOT EXISTS analytics_sessions_visitor_idx ON public.analytics_sessions(site_id, visitor_id);
GRANT SELECT ON public.analytics_sessions TO authenticated;
GRANT ALL ON public.analytics_sessions TO service_role;
ALTER TABLE public.analytics_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "analytics_sessions_team_read" ON public.analytics_sessions FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.sites s WHERE s.id = analytics_sessions.site_id AND public.is_team_member(s.team_id, auth.uid())));

-- analytics_visitors
CREATE TABLE IF NOT EXISTS public.analytics_visitors (
  site_id uuid NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  visitor_id text NOT NULL,
  first_seen timestamptz NOT NULL,
  last_seen timestamptz NOT NULL,
  total_sessions integer NOT NULL DEFAULT 0,
  total_pageviews integer NOT NULL DEFAULT 0,
  total_events integer NOT NULL DEFAULT 0,
  country text,
  device text,
  browser text,
  os text,
  PRIMARY KEY (site_id, visitor_id)
);
CREATE INDEX IF NOT EXISTS analytics_visitors_site_last_idx ON public.analytics_visitors(site_id, last_seen DESC);
GRANT SELECT ON public.analytics_visitors TO authenticated;
GRANT ALL ON public.analytics_visitors TO service_role;
ALTER TABLE public.analytics_visitors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "analytics_visitors_team_read" ON public.analytics_visitors FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.sites s WHERE s.id = analytics_visitors.site_id AND public.is_team_member(s.team_id, auth.uid())));

-- agg_hourly_traffic
CREATE TABLE IF NOT EXISTS public.agg_hourly_traffic (
  site_id uuid NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  hour_ts timestamptz NOT NULL,
  visitors integer NOT NULL DEFAULT 0,
  sessions integer NOT NULL DEFAULT 0,
  pageviews integer NOT NULL DEFAULT 0,
  events_count integer NOT NULL DEFAULT 0,
  PRIMARY KEY (site_id, hour_ts)
);
GRANT SELECT ON public.agg_hourly_traffic TO authenticated;
GRANT ALL ON public.agg_hourly_traffic TO service_role;
ALTER TABLE public.agg_hourly_traffic ENABLE ROW LEVEL SECURITY;
CREATE POLICY "agg_hourly_traffic_team_read" ON public.agg_hourly_traffic FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.sites s WHERE s.id = agg_hourly_traffic.site_id AND public.is_team_member(s.team_id, auth.uid())));

-- generic daily breakdown helper
CREATE TABLE IF NOT EXISTS public.agg_daily_referrers (
  site_id uuid NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  day date NOT NULL,
  referrer_host text NOT NULL,
  source_type text NOT NULL DEFAULT 'referral',
  visits integer NOT NULL DEFAULT 0,
  visitors integer NOT NULL DEFAULT 0,
  PRIMARY KEY (site_id, day, referrer_host)
);
GRANT SELECT ON public.agg_daily_referrers TO authenticated;
GRANT ALL ON public.agg_daily_referrers TO service_role;
ALTER TABLE public.agg_daily_referrers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "agg_daily_referrers_team_read" ON public.agg_daily_referrers FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.sites s WHERE s.id = agg_daily_referrers.site_id AND public.is_team_member(s.team_id, auth.uid())));

CREATE TABLE IF NOT EXISTS public.agg_daily_devices (
  site_id uuid NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  day date NOT NULL,
  device text NOT NULL,
  visits integer NOT NULL DEFAULT 0,
  visitors integer NOT NULL DEFAULT 0,
  PRIMARY KEY (site_id, day, device)
);
GRANT SELECT ON public.agg_daily_devices TO authenticated;
GRANT ALL ON public.agg_daily_devices TO service_role;
ALTER TABLE public.agg_daily_devices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "agg_daily_devices_team_read" ON public.agg_daily_devices FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.sites s WHERE s.id = agg_daily_devices.site_id AND public.is_team_member(s.team_id, auth.uid())));

CREATE TABLE IF NOT EXISTS public.agg_daily_browsers (
  site_id uuid NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  day date NOT NULL,
  browser text NOT NULL,
  visits integer NOT NULL DEFAULT 0,
  visitors integer NOT NULL DEFAULT 0,
  PRIMARY KEY (site_id, day, browser)
);
GRANT SELECT ON public.agg_daily_browsers TO authenticated;
GRANT ALL ON public.agg_daily_browsers TO service_role;
ALTER TABLE public.agg_daily_browsers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "agg_daily_browsers_team_read" ON public.agg_daily_browsers FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.sites s WHERE s.id = agg_daily_browsers.site_id AND public.is_team_member(s.team_id, auth.uid())));

CREATE TABLE IF NOT EXISTS public.agg_daily_countries (
  site_id uuid NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  day date NOT NULL,
  country text NOT NULL,
  visits integer NOT NULL DEFAULT 0,
  visitors integer NOT NULL DEFAULT 0,
  PRIMARY KEY (site_id, day, country)
);
GRANT SELECT ON public.agg_daily_countries TO authenticated;
GRANT ALL ON public.agg_daily_countries TO service_role;
ALTER TABLE public.agg_daily_countries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "agg_daily_countries_team_read" ON public.agg_daily_countries FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.sites s WHERE s.id = agg_daily_countries.site_id AND public.is_team_member(s.team_id, auth.uid())));

CREATE TABLE IF NOT EXISTS public.agg_daily_utm (
  site_id uuid NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  day date NOT NULL,
  utm_source text NOT NULL DEFAULT '',
  utm_medium text NOT NULL DEFAULT '',
  utm_campaign text NOT NULL DEFAULT '',
  visits integer NOT NULL DEFAULT 0,
  visitors integer NOT NULL DEFAULT 0,
  PRIMARY KEY (site_id, day, utm_source, utm_medium, utm_campaign)
);
GRANT SELECT ON public.agg_daily_utm TO authenticated;
GRANT ALL ON public.agg_daily_utm TO service_role;
ALTER TABLE public.agg_daily_utm ENABLE ROW LEVEL SECURITY;
CREATE POLICY "agg_daily_utm_team_read" ON public.agg_daily_utm FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.sites s WHERE s.id = agg_daily_utm.site_id AND public.is_team_member(s.team_id, auth.uid())));
