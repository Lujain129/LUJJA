CREATE OR REPLACE FUNCTION public.is_verified_member()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND email_confirmed_at IS NOT NULL)
$$;
REVOKE EXECUTE ON FUNCTION public.is_verified_member() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_verified_member() TO authenticated, service_role;

CREATE TABLE public.favorites (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  landmark_id UUID NOT NULL REFERENCES public.landmarks(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY (user_id, landmark_id)
);
GRANT SELECT, INSERT, DELETE ON public.favorites TO authenticated;
GRANT ALL ON public.favorites TO service_role;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Verified members read own saved landmarks" ON public.favorites FOR SELECT TO authenticated USING (user_id = auth.uid() AND public.is_verified_member());
CREATE POLICY "Verified members save landmarks" ON public.favorites FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND public.is_verified_member() AND EXISTS (SELECT 1 FROM public.landmarks l WHERE l.id = landmark_id AND l.status = 'published'));
CREATE POLICY "Members remove own saved landmarks" ON public.favorites FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.saved_stories (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  story_id UUID NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY (user_id, story_id)
);
GRANT SELECT, INSERT, DELETE ON public.saved_stories TO authenticated;
GRANT ALL ON public.saved_stories TO service_role;
ALTER TABLE public.saved_stories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Verified members read own saved stories" ON public.saved_stories FOR SELECT TO authenticated USING (user_id = auth.uid() AND public.is_verified_member());
CREATE POLICY "Verified members save stories" ON public.saved_stories FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND public.is_verified_member() AND EXISTS (SELECT 1 FROM public.stories s WHERE s.id = story_id AND s.status = 'published'));
CREATE POLICY "Members remove own saved stories" ON public.saved_stories FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.content_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), entity_type TEXT NOT NULL CHECK (entity_type IN ('landmark', 'story', 'tour')),
  entity_id UUID NOT NULL, payload JSONB NOT NULL, review_status TEXT NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending', 'approved', 'needs_changes')),
  created_by UUID NOT NULL REFERENCES public.profiles(id), reviewed_by UUID REFERENCES public.profiles(id),
  review_note TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), reviewed_at TIMESTAMPTZ
);
CREATE INDEX content_revisions_review_idx ON public.content_revisions (review_status, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.content_revisions TO authenticated;
GRANT ALL ON public.content_revisions TO service_role;
ALTER TABLE public.content_revisions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Editors read revisions" ON public.content_revisions FOR SELECT TO authenticated USING (public.is_content_editor());
CREATE POLICY "Editors submit revisions" ON public.content_revisions FOR INSERT TO authenticated WITH CHECK (public.is_content_editor() AND created_by = auth.uid() AND review_status = 'pending');
CREATE POLICY "Super admins review revisions" ON public.content_revisions FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Editors delete own pending revisions" ON public.content_revisions FOR DELETE TO authenticated USING (created_by = auth.uid() AND review_status = 'pending' AND public.is_content_editor());

CREATE TABLE public.activity_logs (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, actor_id UUID, action TEXT NOT NULL,
  entity_type TEXT NOT NULL, entity_id TEXT, metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.activity_logs TO authenticated;
GRANT ALL ON public.activity_logs TO service_role;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Super admins read activity" ON public.activity_logs FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));

CREATE OR REPLACE FUNCTION public.log_content_activity()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE record_id TEXT; record_data JSONB; old_data JSONB;
BEGIN
  IF TG_OP = 'DELETE' THEN old_data := to_jsonb(OLD); record_id := OLD.id::text; ELSE record_data := to_jsonb(NEW); record_id := NEW.id::text; END IF;
  INSERT INTO public.activity_logs (actor_id, action, entity_type, entity_id, metadata)
  VALUES (auth.uid(), lower(TG_OP), TG_TABLE_NAME, record_id, jsonb_build_object('status', coalesce(record_data ->> 'status', old_data ->> 'status'), 'slug', coalesce(record_data ->> 'slug', old_data ->> 'slug')));
  IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
END;
$$;
CREATE TRIGGER landmark_activity AFTER INSERT OR UPDATE OR DELETE ON public.landmarks FOR EACH ROW EXECUTE FUNCTION public.log_content_activity();
CREATE TRIGGER story_activity AFTER INSERT OR UPDATE OR DELETE ON public.stories FOR EACH ROW EXECUTE FUNCTION public.log_content_activity();
CREATE TRIGGER tour_activity AFTER INSERT OR UPDATE OR DELETE ON public.tours FOR EACH ROW EXECUTE FUNCTION public.log_content_activity();
CREATE TRIGGER country_activity AFTER INSERT OR UPDATE OR DELETE ON public.countries FOR EACH ROW EXECUTE FUNCTION public.log_content_activity();
CREATE TRIGGER city_activity AFTER INSERT OR UPDATE OR DELETE ON public.cities FOR EACH ROW EXECUTE FUNCTION public.log_content_activity();

CREATE TABLE public.site_settings (
  key TEXT PRIMARY KEY, value JSONB NOT NULL, updated_by UUID, updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read public site settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (key LIKE 'public_%' OR public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Super admins manage site settings" ON public.site_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));