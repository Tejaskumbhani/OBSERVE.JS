DROP POLICY IF EXISTS "Team members can view their teams" ON public.teams;
CREATE POLICY "Team members can view their teams" ON public.teams FOR SELECT USING (
  public.is_team_member(teams.id, auth.uid())
);

DROP POLICY IF EXISTS "Team members can view other members of their teams" ON public.team_members;
CREATE POLICY "Team members can view other members of their teams" ON public.team_members FOR SELECT USING (
  public.is_team_member(team_members.team_id, auth.uid())
);

DROP POLICY IF EXISTS "Team owners and admins can manage members" ON public.team_members;
CREATE POLICY "Team owners and admins can manage members" ON public.team_members FOR ALL USING (
  public.has_team_role(team_members.team_id, auth.uid(), 'owner') OR
  public.has_team_role(team_members.team_id, auth.uid(), 'admin')
);

DROP POLICY IF EXISTS "Team members can manage their sites" ON public.sites;
CREATE POLICY "Team members can manage their sites" ON public.sites FOR ALL USING (
  public.is_team_member(sites.team_id, auth.uid())
);

DROP POLICY IF EXISTS "Team members can view their sessions" ON public.sessions;
CREATE POLICY "Team members can view their sessions" ON public.sessions FOR SELECT USING (
  public.is_team_member((SELECT team_id FROM public.sites WHERE id = sessions.site_id), auth.uid())
);

DROP POLICY IF EXISTS "Team members can view their events" ON public.events;
CREATE POLICY "Team members can view their events" ON public.events FOR SELECT USING (
  public.is_team_member((SELECT team_id FROM public.sites WHERE id = events.site_id), auth.uid())
);
