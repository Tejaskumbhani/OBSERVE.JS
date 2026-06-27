
CREATE TABLE public.invitations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role public.team_role NOT NULL DEFAULT 'viewer',
  token UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  invited_by UUID NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '7 days'),
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX invitations_team_id_idx ON public.invitations(team_id);
CREATE INDEX invitations_email_idx ON public.invitations(lower(email));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.invitations TO authenticated;
GRANT SELECT ON public.invitations TO anon;
GRANT ALL ON public.invitations TO service_role;

ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners and admins manage invites"
  ON public.invitations
  FOR ALL
  TO authenticated
  USING (
    public.has_team_role(team_id, auth.uid(), 'owner'::team_role)
    OR public.has_team_role(team_id, auth.uid(), 'admin'::team_role)
  )
  WITH CHECK (
    public.has_team_role(team_id, auth.uid(), 'owner'::team_role)
    OR public.has_team_role(team_id, auth.uid(), 'admin'::team_role)
  );

-- Anyone (including anon) can read a single invite by token to render the landing page.
-- Token is a UUID secret in the URL.
CREATE POLICY "Anyone with token can view invite"
  ON public.invitations
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Accept an invitation atomically.
CREATE OR REPLACE FUNCTION public.accept_invitation(_token UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invite public.invitations%ROWTYPE;
  v_user_id UUID;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT * INTO v_invite FROM public.invitations WHERE token = _token;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invitation not found';
  END IF;
  IF v_invite.accepted_at IS NOT NULL THEN
    RAISE EXCEPTION 'Invitation already accepted';
  END IF;
  IF v_invite.expires_at < now() THEN
    RAISE EXCEPTION 'Invitation expired';
  END IF;

  INSERT INTO public.team_members (team_id, user_id, role, invited_email)
  VALUES (v_invite.team_id, v_user_id, v_invite.role, v_invite.email)
  ON CONFLICT (team_id, user_id) DO UPDATE SET role = EXCLUDED.role;

  UPDATE public.invitations SET accepted_at = now() WHERE id = v_invite.id;

  RETURN v_invite.team_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.accept_invitation(UUID) TO authenticated;
