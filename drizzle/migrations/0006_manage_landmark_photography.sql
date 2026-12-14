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