-- 0000_create_lujja_identity_and_roles.sql
CREATE TYPE public.app_role AS ENUM ('super_admin', 'editor');

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 100),
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'ar')),
  privacy_settings JSONB NOT NULL DEFAULT '{"share_activity": false}'::jsonb,
  deletion_requested_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.is_content_editor()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'editor')
$$;
REVOKE EXECUTE ON FUNCTION public.is_content_editor() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_content_editor() TO authenticated, service_role;

CREATE POLICY "Members read own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id OR public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Members update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Super admins insert profiles" ON public.profiles FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Super admins delete profiles" ON public.profiles FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Members read own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Super admins add roles" ON public.user_roles FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Super admins remove roles" ON public.user_roles FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));

CREATE TABLE public.admin_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE CHECK (email = lower(email) AND char_length(email) <= 255),
  full_name TEXT CHECK (char_length(full_name) <= 100),
  role public.app_role NOT NULL,
  invited_by UUID,
  accepted_by UUID,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_invites TO authenticated;
GRANT ALL ON public.admin_invites TO service_role;
ALTER TABLE public.admin_invites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Super admins manage invitations" ON public.admin_invites FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, preferred_language)
  VALUES (NEW.id, left(coalesce(nullif(NEW.raw_user_meta_data ->> 'full_name', ''), split_part(NEW.email, '@', 1)), 100), coalesce(nullif(NEW.raw_user_meta_data ->> 'preferred_language', ''), 'en'))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.claim_admin_invite()
RETURNS public.app_role LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE invite_record public.admin_invites%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  SELECT * INTO invite_record FROM public.admin_invites i
    JOIN auth.users u ON lower(u.email) = i.email
    WHERE u.id = auth.uid() AND u.email_confirmed_at IS NOT NULL AND i.accepted_at IS NULL
    ORDER BY i.created_at ASC LIMIT 1;
  IF invite_record.id IS NULL THEN RAISE EXCEPTION 'No unaccepted invitation matches this verified account'; END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (auth.uid(), invite_record.role) ON CONFLICT (user_id, role) DO NOTHING;
  UPDATE public.admin_invites SET accepted_by = auth.uid(), accepted_at = now() WHERE id = invite_record.id;
  RETURN invite_record.role;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.claim_admin_invite() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.claim_admin_invite() TO authenticated;

-- 0001_create_lujja_content_and_media.sql
CREATE TYPE public.content_status AS ENUM ('draft', 'pending_review', 'needs_changes', 'published', 'archived');

CREATE TABLE public.countries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), slug TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL, name_ar TEXT NOT NULL, description_en TEXT NOT NULL, description_ar TEXT NOT NULL,
  cultural_intro_en TEXT NOT NULL, cultural_intro_ar TEXT NOT NULL,
  cover_image_url TEXT, image_credit TEXT, published BOOLEAN NOT NULL DEFAULT false,
  created_by UUID, updated_by UUID, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.countries TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.countries TO authenticated;
GRANT ALL ON public.countries TO service_role;
ALTER TABLE public.countries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read published countries" ON public.countries FOR SELECT TO anon, authenticated USING (published OR public.is_content_editor());
CREATE POLICY "Super admins manage countries" ON public.countries FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Editors draft countries" ON public.countries FOR INSERT TO authenticated WITH CHECK (public.is_content_editor() AND NOT published);
CREATE POLICY "Editors edit unpublished countries" ON public.countries FOR UPDATE TO authenticated USING (public.is_content_editor() AND NOT published) WITH CHECK (public.is_content_editor() AND NOT published);

CREATE TABLE public.cities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), country_id UUID NOT NULL REFERENCES public.countries(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE, name_en TEXT NOT NULL, name_ar TEXT NOT NULL,
  description_en TEXT NOT NULL, description_ar TEXT NOT NULL, cover_image_url TEXT, image_credit TEXT,
  published BOOLEAN NOT NULL DEFAULT false, created_by UUID, updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.cities TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cities TO authenticated;
GRANT ALL ON public.cities TO service_role;
ALTER TABLE public.cities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read published cities" ON public.cities FOR SELECT TO anon, authenticated USING (published OR public.is_content_editor());
CREATE POLICY "Super admins manage cities" ON public.cities FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Editors draft cities" ON public.cities FOR INSERT TO authenticated WITH CHECK (public.is_content_editor() AND NOT published);
CREATE POLICY "Editors edit unpublished cities" ON public.cities FOR UPDATE TO authenticated USING (public.is_content_editor() AND NOT published) WITH CHECK (public.is_content_editor() AND NOT published);

CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), slug TEXT NOT NULL UNIQUE, name_en TEXT NOT NULL, name_ar TEXT NOT NULL,
  description_en TEXT NOT NULL DEFAULT '', description_ar TEXT NOT NULL DEFAULT '', published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.categories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read published categories" ON public.categories FOR SELECT TO anon, authenticated USING (published OR public.is_content_editor());
CREATE POLICY "Super admins manage categories" ON public.categories FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Editors draft categories" ON public.categories FOR INSERT TO authenticated WITH CHECK (public.is_content_editor() AND NOT published);
CREATE POLICY "Editors edit unpublished categories" ON public.categories FOR UPDATE TO authenticated USING (public.is_content_editor() AND NOT published) WITH CHECK (public.is_content_editor() AND NOT published);

CREATE TABLE public.landmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), city_id UUID NOT NULL REFERENCES public.cities(id), category_id UUID NOT NULL REFERENCES public.categories(id),
  slug TEXT NOT NULL UNIQUE, name_en TEXT NOT NULL, name_ar TEXT NOT NULL, intro_en TEXT NOT NULL, intro_ar TEXT NOT NULL,
  history_en TEXT NOT NULL, history_ar TEXT NOT NULL, architecture_en TEXT NOT NULL, architecture_ar TEXT NOT NULL,
  cultural_significance_en TEXT NOT NULL, cultural_significance_ar TEXT NOT NULL,
  address_en TEXT, address_ar TEXT, latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90), longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  experience_type TEXT NOT NULL CHECK (experience_type IN ('history', 'architecture', 'culture', 'nature', 'neighborhood')),
  hidden_gem BOOLEAN NOT NULL DEFAULT false, featured BOOLEAN NOT NULL DEFAULT false,
  cover_image_url TEXT, cover_image_alt_en TEXT, cover_image_alt_ar TEXT, image_credit TEXT, image_license TEXT, image_source_url TEXT,
  status public.content_status NOT NULL DEFAULT 'draft', published_at TIMESTAMPTZ,
  created_by UUID, updated_by UUID, reviewed_by UUID, published_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX landmarks_location_idx ON public.landmarks (latitude, longitude);
CREATE INDEX landmarks_status_idx ON public.landmarks (status);
CREATE INDEX landmarks_city_idx ON public.landmarks (city_id);
GRANT SELECT ON public.landmarks TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.landmarks TO authenticated;
GRANT ALL ON public.landmarks TO service_role;
ALTER TABLE public.landmarks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read published landmarks" ON public.landmarks FOR SELECT TO anon, authenticated USING (status = 'published' OR public.is_content_editor());
CREATE POLICY "Super admins manage landmarks" ON public.landmarks FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Editors draft landmarks" ON public.landmarks FOR INSERT TO authenticated WITH CHECK (public.is_content_editor() AND status IN ('draft', 'pending_review', 'needs_changes'));
CREATE POLICY "Editors edit unpublished landmarks" ON public.landmarks FOR UPDATE TO authenticated USING (public.is_content_editor() AND status <> 'published') WITH CHECK (public.is_content_editor() AND status IN ('draft', 'pending_review', 'needs_changes'));

CREATE TABLE public.landmark_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), landmark_id UUID NOT NULL REFERENCES public.landmarks(id) ON DELETE CASCADE,
  url TEXT NOT NULL, alt_en TEXT NOT NULL, alt_ar TEXT NOT NULL, credit TEXT NOT NULL, license TEXT NOT NULL, source_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.landmark_images TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.landmark_images TO authenticated;
GRANT ALL ON public.landmark_images TO service_role;
ALTER TABLE public.landmark_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read public landmark images" ON public.landmark_images FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.landmarks l WHERE l.id = landmark_id AND (l.status = 'published' OR public.is_content_editor())));
CREATE POLICY "Super admins manage landmark images" ON public.landmark_images FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Editors manage draft landmark images" ON public.landmark_images FOR INSERT TO authenticated WITH CHECK (public.is_content_editor() AND EXISTS (SELECT 1 FROM public.landmarks l WHERE l.id = landmark_id AND l.status <> 'published'));
CREATE POLICY "Editors update draft landmark images" ON public.landmark_images FOR UPDATE TO authenticated USING (public.is_content_editor() AND EXISTS (SELECT 1 FROM public.landmarks l WHERE l.id = landmark_id AND l.status <> 'published')) WITH CHECK (public.is_content_editor() AND EXISTS (SELECT 1 FROM public.landmarks l WHERE l.id = landmark_id AND l.status <> 'published'));

CREATE TABLE public.visitor_info (
  landmark_id UUID PRIMARY KEY REFERENCES public.landmarks(id) ON DELETE CASCADE,
  opening_hours_en TEXT, opening_hours_ar TEXT, ticket_price_en TEXT, ticket_price_ar TEXT,
  suggested_duration_en TEXT, suggested_duration_ar TEXT, official_website TEXT,
  accessibility_en TEXT, accessibility_ar TEXT, verified_at TIMESTAMPTZ
);
GRANT SELECT ON public.visitor_info TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.visitor_info TO authenticated;
GRANT ALL ON public.visitor_info TO service_role;
ALTER TABLE public.visitor_info ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read public visitor information" ON public.visitor_info FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.landmarks l WHERE l.id = landmark_id AND (l.status = 'published' OR public.is_content_editor())));
CREATE POLICY "Super admins manage visitor information" ON public.visitor_info FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Editors add draft visitor information" ON public.visitor_info FOR INSERT TO authenticated WITH CHECK (public.is_content_editor() AND EXISTS (SELECT 1 FROM public.landmarks l WHERE l.id = landmark_id AND l.status <> 'published'));
CREATE POLICY "Editors edit draft visitor information" ON public.visitor_info FOR UPDATE TO authenticated USING (public.is_content_editor() AND EXISTS (SELECT 1 FROM public.landmarks l WHERE l.id = landmark_id AND l.status <> 'published')) WITH CHECK (public.is_content_editor() AND EXISTS (SELECT 1 FROM public.landmarks l WHERE l.id = landmark_id AND l.status <> 'published'));

CREATE TABLE public.story_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), slug TEXT NOT NULL UNIQUE, name_en TEXT NOT NULL, name_ar TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('historical', 'exploration')), published BOOLEAN NOT NULL DEFAULT false
);
GRANT SELECT ON public.story_categories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.story_categories TO authenticated;
GRANT ALL ON public.story_categories TO service_role;
ALTER TABLE public.story_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read published story categories" ON public.story_categories FOR SELECT TO anon, authenticated USING (published OR public.is_content_editor());
CREATE POLICY "Super admins manage story categories" ON public.story_categories FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Editors draft story categories" ON public.story_categories FOR INSERT TO authenticated WITH CHECK (public.is_content_editor() AND NOT published);

CREATE TABLE public.stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), category_id UUID NOT NULL REFERENCES public.story_categories(id),
  slug TEXT NOT NULL UNIQUE, title_en TEXT NOT NULL, title_ar TEXT NOT NULL, excerpt_en TEXT NOT NULL, excerpt_ar TEXT NOT NULL,
  content_en TEXT NOT NULL, content_ar TEXT NOT NULL, author_name TEXT NOT NULL,
  cover_image_url TEXT, cover_image_alt_en TEXT, cover_image_alt_ar TEXT, image_credit TEXT, image_license TEXT, image_source_url TEXT,
  featured BOOLEAN NOT NULL DEFAULT false, status public.content_status NOT NULL DEFAULT 'draft', published_at TIMESTAMPTZ,
  created_by UUID, updated_by UUID, reviewed_by UUID, published_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX stories_status_idx ON public.stories (status);
GRANT SELECT ON public.stories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.stories TO authenticated;
GRANT ALL ON public.stories TO service_role;
ALTER TABLE public.stories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read published stories" ON public.stories FOR SELECT TO anon, authenticated USING (status = 'published' OR public.is_content_editor());
CREATE POLICY "Super admins manage stories" ON public.stories FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Editors draft stories" ON public.stories FOR INSERT TO authenticated WITH CHECK (public.is_content_editor() AND status IN ('draft', 'pending_review', 'needs_changes'));
CREATE POLICY "Editors edit unpublished stories" ON public.stories FOR UPDATE TO authenticated USING (public.is_content_editor() AND status <> 'published') WITH CHECK (public.is_content_editor() AND status IN ('draft', 'pending_review', 'needs_changes'));

CREATE TABLE public.story_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), story_id UUID NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
  url TEXT NOT NULL, alt_en TEXT NOT NULL, alt_ar TEXT NOT NULL, credit TEXT NOT NULL, license TEXT NOT NULL, source_url TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0
);
GRANT SELECT ON public.story_images TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.story_images TO authenticated;
GRANT ALL ON public.story_images TO service_role;
ALTER TABLE public.story_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read public story images" ON public.story_images FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.stories s WHERE s.id = story_id AND (s.status = 'published' OR public.is_content_editor())));
CREATE POLICY "Super admins manage story images" ON public.story_images FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Editors add draft story images" ON public.story_images FOR INSERT TO authenticated WITH CHECK (public.is_content_editor() AND EXISTS (SELECT 1 FROM public.stories s WHERE s.id = story_id AND s.status <> 'published'));

CREATE TABLE public.story_landmarks (
  story_id UUID NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
  landmark_id UUID NOT NULL REFERENCES public.landmarks(id) ON DELETE CASCADE,
  PRIMARY KEY (story_id, landmark_id)
);
GRANT SELECT ON public.story_landmarks TO anon;
GRANT SELECT, INSERT, DELETE ON public.story_landmarks TO authenticated;
GRANT ALL ON public.story_landmarks TO service_role;
ALTER TABLE public.story_landmarks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read public story landmark links" ON public.story_landmarks FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.stories s WHERE s.id = story_id AND (s.status = 'published' OR public.is_content_editor())));
CREATE POLICY "Super admins manage story landmark links" ON public.story_landmarks FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Editors link draft stories" ON public.story_landmarks FOR INSERT TO authenticated WITH CHECK (public.is_content_editor() AND EXISTS (SELECT 1 FROM public.stories s WHERE s.id = story_id AND s.status <> 'published'));

CREATE TABLE public.tours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), landmark_id UUID NOT NULL REFERENCES public.landmarks(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE, name_en TEXT NOT NULL, name_ar TEXT NOT NULL, description_en TEXT NOT NULL, description_ar TEXT NOT NULL,
  operator_name TEXT NOT NULL, duration_en TEXT NOT NULL, duration_ar TEXT NOT NULL, language_en TEXT NOT NULL, language_ar TEXT NOT NULL,
  price_text_en TEXT, price_text_ar TEXT, availability_en TEXT, availability_ar TEXT, booking_url TEXT NOT NULL,
  last_verified_at TIMESTAMPTZ NOT NULL, status public.content_status NOT NULL DEFAULT 'draft', featured BOOLEAN NOT NULL DEFAULT false,
  created_by UUID, updated_by UUID, reviewed_by UUID, published_by UUID, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.tours TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tours TO authenticated;
GRANT ALL ON public.tours TO service_role;
ALTER TABLE public.tours ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read published tours" ON public.tours FOR SELECT TO anon, authenticated USING (status = 'published' OR public.is_content_editor());
CREATE POLICY "Super admins manage tours" ON public.tours FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Editors draft tours" ON public.tours FOR INSERT TO authenticated WITH CHECK (public.is_content_editor() AND status IN ('draft', 'pending_review', 'needs_changes'));
CREATE POLICY "Editors edit unpublished tours" ON public.tours FOR UPDATE TO authenticated USING (public.is_content_editor() AND status <> 'published') WITH CHECK (public.is_content_editor() AND status IN ('draft', 'pending_review', 'needs_changes'));

CREATE TABLE public.content_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), entity_type TEXT NOT NULL CHECK (entity_type IN ('landmark', 'story', 'tour')),
  entity_id UUID NOT NULL, source_title TEXT NOT NULL, url TEXT NOT NULL, source_type TEXT NOT NULL,
  supported_claims_en TEXT NOT NULL, supported_claims_ar TEXT NOT NULL, verified_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX content_sources_entity_idx ON public.content_sources (entity_type, entity_id);
GRANT SELECT ON public.content_sources TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.content_sources TO authenticated;
GRANT ALL ON public.content_sources TO service_role;
ALTER TABLE public.content_sources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read sources for published content" ON public.content_sources FOR SELECT TO anon, authenticated USING (
  public.is_content_editor() OR
  (entity_type = 'landmark' AND EXISTS (SELECT 1 FROM public.landmarks l WHERE l.id = entity_id AND l.status = 'published')) OR
  (entity_type = 'story' AND EXISTS (SELECT 1 FROM public.stories s WHERE s.id = entity_id AND s.status = 'published')) OR
  (entity_type = 'tour' AND EXISTS (SELECT 1 FROM public.tours t WHERE t.id = entity_id AND t.status = 'published'))
);
CREATE POLICY "Super admins manage sources" ON public.content_sources FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Editors add sources" ON public.content_sources FOR INSERT TO authenticated WITH CHECK (public.is_content_editor());

CREATE TABLE public.media_library (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), storage_path TEXT NOT NULL UNIQUE, public_url TEXT NOT NULL,
  alt_en TEXT NOT NULL, alt_ar TEXT NOT NULL, credit TEXT NOT NULL DEFAULT 'LUJJA', license TEXT NOT NULL DEFAULT 'Owned by LUJJA',
  mime_type TEXT NOT NULL, size_bytes INTEGER NOT NULL, is_public BOOLEAN NOT NULL DEFAULT false,
  uploaded_by UUID, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.media_library TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.media_library TO authenticated;
GRANT ALL ON public.media_library TO service_role;
ALTER TABLE public.media_library ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read public media records" ON public.media_library FOR SELECT TO anon, authenticated USING (is_public OR public.is_content_editor());
CREATE POLICY "Super admins manage media records" ON public.media_library FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Editors add media records" ON public.media_library FOR INSERT TO authenticated WITH CHECK (public.is_content_editor() AND uploaded_by = auth.uid());
CREATE POLICY "Editors update own media records" ON public.media_library FOR UPDATE TO authenticated USING (public.is_content_editor() AND uploaded_by = auth.uid() AND NOT is_public) WITH CHECK (public.is_content_editor() AND uploaded_by = auth.uid() AND NOT is_public);

-- 0002_create_lujja_collections_revisions_and_audit.sql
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

-- 0003_invite_initial_lujja_super_admin.sql
INSERT INTO public.admin_invites (email, full_name, role) VALUES ('damin.lujja@gmail.com', 'LUJJA Admin', 'super_admin') ON CONFLICT (email) DO UPDATE SET role = 'super_admin', accepted_at = NULL, accepted_by = NULL;

-- 0004_enforce_publication_and_atomic_reviews.sql
GRANT EXECUTE ON FUNCTION public.is_content_editor() TO anon;
ALTER POLICY "Read public site settings" ON public.site_settings USING (key LIKE 'public_%');
CREATE POLICY "Super admins read all site settings" ON public.site_settings FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));
GRANT INSERT, DELETE ON public.user_roles TO authenticated;

CREATE OR REPLACE FUNCTION public.claim_admin_invite() RETURNS public.app_role LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE invite_record public.admin_invites%ROWTYPE;
BEGIN
IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
SELECT i.* INTO invite_record FROM public.admin_invites i JOIN auth.users u ON lower(u.email)=i.email WHERE u.id=auth.uid() AND u.email_confirmed_at IS NOT NULL AND i.accepted_at IS NULL ORDER BY i.created_at LIMIT 1;
IF invite_record.id IS NULL THEN RAISE EXCEPTION 'No unaccepted invitation matches this verified account'; END IF;
INSERT INTO public.user_roles(user_id,role) VALUES(auth.uid(),invite_record.role) ON CONFLICT(user_id,role) DO NOTHING;
UPDATE public.admin_invites SET accepted_by=auth.uid(),accepted_at=now() WHERE id=invite_record.id;
RETURN invite_record.role;
END; $$;

CREATE OR REPLACE FUNCTION public.validate_content_publication() RETURNS TRIGGER LANGUAGE plpgsql SET search_path=public AS $$
DECLARE d JSONB; f TEXT; required_fields TEXT[]; kind TEXT;
BEGIN
 d:=to_jsonb(NEW); kind:=CASE TG_TABLE_NAME WHEN 'landmarks' THEN 'landmark' WHEN 'stories' THEN 'story' ELSE 'tour' END;
 IF auth.uid() IS NOT NULL THEN
   IF TG_OP='INSERT' THEN NEW.created_by:=auth.uid(); END IF;
   NEW.updated_by:=auth.uid(); NEW.updated_at:=now();
   IF NEW.status='published' THEN
     IF NOT public.has_role(auth.uid(),'super_admin') THEN RAISE EXCEPTION 'Only Super Admin may publish'; END IF;
     NEW.published_by:=auth.uid(); NEW.reviewed_by:=auth.uid();
   END IF;
 END IF;
 IF NEW.status='published' THEN
   required_fields:=CASE kind WHEN 'landmark' THEN ARRAY['name_en','name_ar','intro_en','intro_ar','history_en','history_ar','architecture_en','architecture_ar','cultural_significance_en','cultural_significance_ar'] WHEN 'story' THEN ARRAY['title_en','title_ar','excerpt_en','excerpt_ar','content_en','content_ar'] ELSE ARRAY['name_en','name_ar','description_en','description_ar','operator_name','duration_en','duration_ar','booking_url'] END;
   FOREACH f IN ARRAY required_fields LOOP IF coalesce(trim(d->>f),'')='' THEN RAISE EXCEPTION 'Complete bilingual content required: %',f; END IF; END LOOP;
   IF NOT EXISTS(SELECT 1 FROM public.content_sources s WHERE s.entity_id=NEW.id AND s.entity_type=kind AND s.verified_at IS NOT NULL AND s.url ~ '^https://') THEN RAISE EXCEPTION 'Verified source required before publication'; END IF;
   IF kind IN('landmark','story') AND coalesce(d->>'cover_image_url','')<>'' AND (coalesce(d->>'image_credit','')='' OR coalesce(d->>'image_license','')='' OR coalesce(d->>'image_source_url','')='') THEN RAISE EXCEPTION 'Image attribution, license and source required'; END IF;
 END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER validate_landmark_publication BEFORE INSERT OR UPDATE ON public.landmarks FOR EACH ROW EXECUTE FUNCTION public.validate_content_publication();
CREATE TRIGGER validate_story_publication BEFORE INSERT OR UPDATE ON public.stories FOR EACH ROW EXECUTE FUNCTION public.validate_content_publication();
CREATE TRIGGER validate_tour_publication BEFORE INSERT OR UPDATE ON public.tours FOR EACH ROW EXECUTE FUNCTION public.validate_content_publication();

CREATE OR REPLACE FUNCTION public.approve_content_revision(_revision_id UUID) RETURNS UUID LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
DECLARE r public.content_revisions%ROWTYPE; target_table TEXT; allowed TEXT[]; assignments TEXT; k TEXT;
BEGIN
 IF NOT public.has_role(auth.uid(),'super_admin') THEN RAISE EXCEPTION 'Only Super Admin may approve revisions'; END IF;
 SELECT * INTO r FROM public.content_revisions WHERE id=_revision_id AND review_status='pending' FOR UPDATE;
 IF r.id IS NULL THEN RAISE EXCEPTION 'Pending revision not found'; END IF;
 target_table:=CASE r.entity_type WHEN 'landmark' THEN 'landmarks' WHEN 'story' THEN 'stories' ELSE 'tours' END;
 allowed:=CASE r.entity_type WHEN 'landmark' THEN ARRAY['name_en','name_ar','intro_en','intro_ar','history_en','history_ar','architecture_en','architecture_ar','cultural_significance_en','cultural_significance_ar','address_en','address_ar','cover_image_url','cover_image_alt_en','cover_image_alt_ar','image_credit','image_license','image_source_url'] WHEN 'story' THEN ARRAY['title_en','title_ar','excerpt_en','excerpt_ar','content_en','content_ar','author_name','cover_image_url','cover_image_alt_en','cover_image_alt_ar','image_credit','image_license','image_source_url'] ELSE ARRAY['name_en','name_ar','description_en','description_ar','operator_name','duration_en','duration_ar','language_en','language_ar','price_text_en','price_text_ar','availability_en','availability_ar','booking_url'] END;
 assignments:='';
 FOREACH k IN ARRAY allowed LOOP IF r.payload ? k THEN assignments:=assignments||format('%I=%L,',k,r.payload->>k); END IF; END LOOP;
 IF assignments='' THEN RAISE EXCEPTION 'Revision contains no editable fields'; END IF;
 EXECUTE format('UPDATE public.%I SET %s updated_by=$1, reviewed_by=$1, updated_at=now() WHERE id=$2',target_table,assignments) USING auth.uid(),r.entity_id;
 UPDATE public.content_revisions SET review_status='approved',reviewed_by=auth.uid(),reviewed_at=now() WHERE id=r.id;
 RETURN r.entity_id;
END; $$;
REVOKE EXECUTE ON FUNCTION public.approve_content_revision(UUID) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.approve_content_revision(UUID) TO authenticated;

-- 0005_secure_editor_media_uploads.sql
CREATE POLICY "Editors upload own media" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='lujja-media' AND (storage.foldername(name))[1]=(select auth.uid())::text AND (select public.is_content_editor()));
CREATE POLICY "Editors read media" ON storage.objects FOR SELECT TO authenticated USING (bucket_id='lujja-media' AND (select public.is_content_editor()));
CREATE POLICY "Editors update own media" ON storage.objects FOR UPDATE TO authenticated USING(bucket_id='lujja-media' AND ((storage.foldername(name))[1]=(select auth.uid())::text OR (select public.has_role((select auth.uid()),'super_admin')))) WITH CHECK(bucket_id='lujja-media' AND (select public.is_content_editor()));
CREATE POLICY "Editors remove own media" ON storage.objects FOR DELETE TO authenticated USING(bucket_id='lujja-media' AND (select public.is_content_editor()) AND ((storage.foldername(name))[1]=(select auth.uid())::text OR (select public.has_role((select auth.uid()),'super_admin'))));

-- 0006_manage_landmark_photography.sql
CREATE OR REPLACE FUNCTION public.manage_landmark_photos(_landmark_id uuid, _action text, _payload jsonb DEFAULT '{}'::jsonb)
RETURNS uuid LANGUAGE plpgsql SET search_path = public AS $$
DECLARE l public.landmarks%ROWTYPE; i public.landmark_images%ROWTYPE; image_id uuid; media_id uuid; image_url text; ids uuid[]; old_url text;
BEGIN
 IF NOT (select public.has_role((select auth.uid()), 'super_admin')) THEN RAISE EXCEPTION 'Only Super Admin may manage landmark photographs'; END IF;
 SELECT * INTO l FROM public.landmarks WHERE id=_landmark_id FOR UPDATE;
 IF l.id IS NULL THEN RAISE EXCEPTION 'Landmark not found'; END IF;
 IF _action='upload' THEN
  IF coalesce(_payload->>'storage_path','') NOT LIKE auth.uid()::text || '/%' THEN RAISE EXCEPTION 'Invalid upload owner'; END IF;
  IF coalesce(_payload->>'mime_type','') NOT IN ('image/jpeg','image/png','image/webp') OR coalesce((_payload->>'size_bytes')::integer,0) NOT BETWEEN 1 AND 8388608 THEN RAISE EXCEPTION 'Invalid image type or size'; END IF;
  IF EXISTS(SELECT 1 FROM unnest(ARRAY['alt_en','alt_ar','credit','license','source_url']) f WHERE length(trim(coalesce(_payload->>f,'')))<2) THEN RAISE EXCEPTION 'Complete bilingual descriptions, credit, license and source required'; END IF;
  IF (_payload->>'source_url') !~ '^https://' THEN RAISE EXCEPTION 'HTTPS source required'; END IF;
  media_id:=(_payload->>'media_id')::uuid; image_url:='/api/public/media/'||media_id::text;
  INSERT INTO public.media_library(id,storage_path,public_url,alt_en,alt_ar,credit,license,mime_type,size_bytes,is_public,uploaded_by)
  VALUES(media_id,_payload->>'storage_path',image_url,_payload->>'alt_en',_payload->>'alt_ar',_payload->>'credit',_payload->>'license',_payload->>'mime_type',(_payload->>'size_bytes')::integer,true,auth.uid());
  image_id:=nullif(_payload->>'image_id','')::uuid;
  IF image_id IS NOT NULL THEN
   SELECT * INTO i FROM public.landmark_images WHERE id=image_id AND landmark_id=l.id;
   IF i.id IS NULL THEN RAISE EXCEPTION 'Photograph not found'; END IF;
   old_url:=i.url;
   UPDATE public.landmark_images SET url=image_url,alt_en=_payload->>'alt_en',alt_ar=_payload->>'alt_ar',credit=_payload->>'credit',license=_payload->>'license',source_url=_payload->>'source_url' WHERE id=i.id;
  ELSE
   INSERT INTO public.landmark_images(landmark_id,url,alt_en,alt_ar,credit,license,source_url,sort_order)
   VALUES(l.id,image_url,_payload->>'alt_en',_payload->>'alt_ar',_payload->>'credit',_payload->>'license',_payload->>'source_url',coalesce((SELECT max(sort_order)+1 FROM public.landmark_images WHERE landmark_id=l.id),0)) RETURNING id INTO image_id;
  END IF;
  IF (_payload->>'as_cover')::boolean IS TRUE OR l.cover_image_url=old_url THEN
   UPDATE public.landmarks SET cover_image_url=image_url,cover_image_alt_en=_payload->>'alt_en',cover_image_alt_ar=_payload->>'alt_ar',image_credit=_payload->>'credit',image_license=_payload->>'license',image_source_url=_payload->>'source_url' WHERE id=l.id;
  END IF;
 ELSIF _action='reorder' THEN
  SELECT array_agg(value::uuid) INTO ids FROM jsonb_array_elements_text(_payload->'ids');
  IF coalesce(cardinality(ids),0)<>(SELECT count(*) FROM public.landmark_images WHERE landmark_id=l.id) OR (SELECT count(DISTINCT x) FROM unnest(ids) x)<>cardinality(ids) OR EXISTS(SELECT 1 FROM unnest(ids) x WHERE NOT EXISTS(SELECT 1 FROM public.landmark_images WHERE id=x AND landmark_id=l.id)) THEN RAISE EXCEPTION 'Provide each landmark image exactly once'; END IF;
  UPDATE public.landmark_images g SET sort_order=o.n-1 FROM unnest(ids) WITH ORDINALITY o(id,n) WHERE g.id=o.id AND g.landmark_id=l.id;
 ELSIF _action IN ('remove','cover') THEN
  SELECT * INTO i FROM public.landmark_images WHERE id=(_payload->>'image_id')::uuid AND landmark_id=l.id;
  IF i.id IS NULL THEN RAISE EXCEPTION 'Photograph not found'; END IF;
  IF _action='cover' THEN
   UPDATE public.landmarks SET cover_image_url=i.url,cover_image_alt_en=i.alt_en,cover_image_alt_ar=i.alt_ar,image_credit=i.credit,image_license=i.license,image_source_url=i.source_url WHERE id=l.id;
  ELSE
   DELETE FROM public.landmark_images WHERE id=i.id AND landmark_id=l.id;
   IF l.cover_image_url=i.url THEN UPDATE public.landmarks SET cover_image_url=NULL,cover_image_alt_en=NULL,cover_image_alt_ar=NULL,image_credit=NULL,image_license=NULL,image_source_url=NULL WHERE id=l.id; END IF;
  END IF;
 ELSIF _action='clear_cover' THEN
  UPDATE public.landmarks SET cover_image_url=NULL,cover_image_alt_en=NULL,cover_image_alt_ar=NULL,image_credit=NULL,image_license=NULL,image_source_url=NULL WHERE id=l.id;
 ELSE RAISE EXCEPTION 'Invalid photo action'; END IF;
 INSERT INTO public.activity_logs(actor_id,action,entity_type,entity_id,metadata) VALUES(auth.uid(),'photo_'||_action,'landmark',l.id::text,jsonb_build_object('image_id',image_id));
 RETURN l.id;
END; $$;
REVOKE EXECUTE ON FUNCTION public.manage_landmark_photos(uuid,text,jsonb) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.manage_landmark_photos(uuid,text,jsonb) TO authenticated,service_role;

-- 0007_audit_landmark_photography.sql
CREATE OR REPLACE FUNCTION public.manage_landmark_photos(_landmark_id uuid, _action text, _payload jsonb DEFAULT '{}'::jsonb)
RETURNS uuid LANGUAGE plpgsql SET search_path = public AS $$
DECLARE l public.landmarks%ROWTYPE; i public.landmark_images%ROWTYPE; image_id uuid; media_id uuid; image_url text; ids uuid[]; old_url text;
BEGIN
 IF NOT (select public.has_role((select auth.uid()), 'super_admin')) THEN RAISE EXCEPTION 'Only Super Admin may manage landmark photographs'; END IF;
 SELECT * INTO l FROM public.landmarks WHERE id=_landmark_id FOR UPDATE;
 IF l.id IS NULL THEN RAISE EXCEPTION 'Landmark not found'; END IF;
 IF _action='upload' THEN
  IF coalesce(_payload->>'storage_path','') NOT LIKE auth.uid()::text || '/%' THEN RAISE EXCEPTION 'Invalid upload owner'; END IF;
  IF coalesce(_payload->>'mime_type','') NOT IN ('image/jpeg','image/png','image/webp') OR coalesce((_payload->>'size_bytes')::integer,0) NOT BETWEEN 1 AND 8388608 THEN RAISE EXCEPTION 'Invalid image type or size'; END IF;
  IF EXISTS(SELECT 1 FROM unnest(ARRAY['alt_en','alt_ar','credit','license','source_url']) f WHERE length(trim(coalesce(_payload->>f,'')))<2) THEN RAISE EXCEPTION 'Complete bilingual descriptions, credit, license and source required'; END IF;
  IF (_payload->>'source_url') !~ '^https://' THEN RAISE EXCEPTION 'HTTPS source required'; END IF;
  media_id:=(_payload->>'media_id')::uuid; image_url:='/api/public/media/'||media_id::text;
  INSERT INTO public.media_library(id,storage_path,public_url,alt_en,alt_ar,credit,license,mime_type,size_bytes,is_public,uploaded_by)
  VALUES(media_id,_payload->>'storage_path',image_url,_payload->>'alt_en',_payload->>'alt_ar',_payload->>'credit',_payload->>'license',_payload->>'mime_type',(_payload->>'size_bytes')::integer,true,auth.uid());
  image_id:=nullif(_payload->>'image_id','')::uuid;
  IF image_id IS NOT NULL THEN
   SELECT * INTO i FROM public.landmark_images WHERE id=image_id AND landmark_id=l.id;
   IF i.id IS NULL THEN RAISE EXCEPTION 'Photograph not found'; END IF;
   old_url:=i.url;
   UPDATE public.landmark_images SET url=image_url,alt_en=_payload->>'alt_en',alt_ar=_payload->>'alt_ar',credit=_payload->>'credit',license=_payload->>'license',source_url=_payload->>'source_url' WHERE id=i.id;
  ELSE
   INSERT INTO public.landmark_images(landmark_id,url,alt_en,alt_ar,credit,license,source_url,sort_order)
   VALUES(l.id,image_url,_payload->>'alt_en',_payload->>'alt_ar',_payload->>'credit',_payload->>'license',_payload->>'source_url',coalesce((SELECT max(sort_order)+1 FROM public.landmark_images WHERE landmark_id=l.id),0)) RETURNING id INTO image_id;
  END IF;
  IF (_payload->>'as_cover')::boolean IS TRUE OR l.cover_image_url=old_url THEN
   UPDATE public.landmarks SET cover_image_url=image_url,cover_image_alt_en=_payload->>'alt_en',cover_image_alt_ar=_payload->>'alt_ar',image_credit=_payload->>'credit',image_license=_payload->>'license',image_source_url=_payload->>'source_url' WHERE id=l.id;
  END IF;
 ELSIF _action='reorder' THEN
  SELECT array_agg(value::uuid) INTO ids FROM jsonb_array_elements_text(_payload->'ids');
  IF coalesce(cardinality(ids),0)<>(SELECT count(*) FROM public.landmark_images WHERE landmark_id=l.id) OR (SELECT count(DISTINCT x) FROM unnest(ids) x)<>cardinality(ids) OR EXISTS(SELECT 1 FROM unnest(ids) x WHERE NOT EXISTS(SELECT 1 FROM public.landmark_images WHERE id=x AND landmark_id=l.id)) THEN RAISE EXCEPTION 'Provide each landmark image exactly once'; END IF;
  UPDATE public.landmark_images g SET sort_order=o.n-1 FROM unnest(ids) WITH ORDINALITY o(id,n) WHERE g.id=o.id AND g.landmark_id=l.id;
 ELSIF _action IN ('remove','cover') THEN
  SELECT * INTO i FROM public.landmark_images WHERE id=(_payload->>'image_id')::uuid AND landmark_id=l.id;
  IF i.id IS NULL THEN RAISE EXCEPTION 'Photograph not found'; END IF;
  IF _action='cover' THEN
   UPDATE public.landmarks SET cover_image_url=i.url,cover_image_alt_en=i.alt_en,cover_image_alt_ar=i.alt_ar,image_credit=i.credit,image_license=i.license,image_source_url=i.source_url WHERE id=l.id;
  ELSE
   DELETE FROM public.landmark_images WHERE id=i.id AND landmark_id=l.id;
   IF l.cover_image_url=i.url THEN UPDATE public.landmarks SET cover_image_url=NULL,cover_image_alt_en=NULL,cover_image_alt_ar=NULL,image_credit=NULL,image_license=NULL,image_source_url=NULL WHERE id=l.id; END IF;
  END IF;
 ELSIF _action='clear_cover' THEN
  UPDATE public.landmarks SET cover_image_url=NULL,cover_image_alt_en=NULL,cover_image_alt_ar=NULL,image_credit=NULL,image_license=NULL,image_source_url=NULL WHERE id=l.id;
 ELSE RAISE EXCEPTION 'Invalid photo action'; END IF;
 RETURN l.id;
END; $$;
REVOKE EXECUTE ON FUNCTION public.manage_landmark_photos(uuid,text,jsonb) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.manage_landmark_photos(uuid,text,jsonb) TO authenticated,service_role;
CREATE TRIGGER audit_landmark_photos AFTER INSERT OR UPDATE OR DELETE ON public.landmark_images FOR EACH ROW EXECUTE FUNCTION public.log_content_activity();


-- 0008_protect_editor_media_publication.sql
ALTER POLICY "Editors add media records" ON public.media_library WITH CHECK ((select public.is_content_editor()) AND uploaded_by=(select auth.uid()) AND (NOT is_public OR (select public.has_role((select auth.uid()),'super_admin'))));