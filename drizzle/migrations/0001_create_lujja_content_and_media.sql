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