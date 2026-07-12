
-- Fix 1: Restrict invitations public SELECT; provide SECURITY DEFINER RPC
DROP POLICY IF EXISTS "Anyone with token can view invite" ON public.invitations;

CREATE OR REPLACE FUNCTION public.get_invitation_by_token(_token uuid)
RETURNS TABLE (id uuid, email text, role team_role, expires_at timestamptz, accepted_at timestamptz, team_name text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT i.id, i.email, i.role, i.expires_at, i.accepted_at, t.name
  FROM public.invitations i
  LEFT JOIN public.teams t ON t.id = i.team_id
  WHERE i.token = _token
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_invitation_by_token(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_invitation_by_token(uuid) TO anon, authenticated;

-- Fix 2: sites - add WITH CHECK
DROP POLICY IF EXISTS "Team members can manage their sites" ON public.sites;
CREATE POLICY "Team members can manage their sites" ON public.sites
FOR ALL TO authenticated
USING (public.is_team_member(team_id, auth.uid()))
WITH CHECK (public.is_team_member(team_id, auth.uid()));

-- Fix 3: team_members - add WITH CHECK
DROP POLICY IF EXISTS "Team owners and admins can manage members" ON public.team_members;
CREATE POLICY "Team owners and admins can manage members" ON public.team_members
FOR ALL TO authenticated
USING (public.has_team_role(team_id, auth.uid(), 'owner'::team_role) OR public.has_team_role(team_id, auth.uid(), 'admin'::team_role))
WITH CHECK (public.has_team_role(team_id, auth.uid(), 'owner'::team_role) OR public.has_team_role(team_id, auth.uid(), 'admin'::team_role));

-- Fix 4: Revoke EXECUTE on trigger-only SECURITY DEFINER functions from signed-in users
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
