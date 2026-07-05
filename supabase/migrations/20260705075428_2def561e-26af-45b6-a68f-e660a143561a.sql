REVOKE ALL ON FUNCTION public.is_team_member(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_team_member(uuid, uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.has_team_role(uuid, uuid, public.team_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_team_role(uuid, uuid, public.team_role) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.accept_invitation(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.accept_invitation(uuid) TO authenticated;

DO $$ BEGIN
  CREATE POLICY "dlq_service_role_only" ON public.ingestion_dlq
    FOR ALL TO service_role USING (true) WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
REVOKE ALL ON public.ingestion_dlq FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.ingestion_dlq TO service_role;