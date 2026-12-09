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