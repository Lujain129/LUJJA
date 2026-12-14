import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { matchesPhotoSignature, photoUploadSchema } from "./landmark-photos";

export const uploadLandmarkPhoto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth]).inputValidator(input => photoUploadSchema.parse(input))
  .handler(async ({ context, data }) => {
    const { data: allowed, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "super_admin" });
    if (roleError || !allowed) throw new Error("Only Super Admin may manage landmark photographs");
    if (!data.storagePath.startsWith(context.userId + "/")) throw new Error("Invalid upload owner");
    const { data: image, error } = await context.supabase.storage.from("lujja-media").download(data.storagePath);
    if (error || !image || image.size !== data.sizeBytes) throw new Error("Uploaded image could not be verified");
    if (!matchesPhotoSignature(new Uint8Array(await image.slice(0, 12).arrayBuffer()), data.mimeType)) throw new Error("The uploaded file is not a supported photograph");
    const { error: saveError } = await context.supabase.rpc("manage_landmark_photos", {
      _landmark_id: data.landmarkId, _action: "upload", _payload: {
        media_id: data.mediaId, storage_path: data.storagePath, mime_type: data.mimeType, size_bytes: data.sizeBytes,
        alt_en: data.altEn, alt_ar: data.altAr, credit: data.credit, license: data.license,
        source_url: data.sourceUrl, as_cover: data.asCover, ...(data.imageId ? { image_id: data.imageId } : {}),
      },
    });
    if (saveError) throw new Error(saveError.message);
    return { ok: true };
  });

export const manageLandmarkPhotos = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth]).inputValidator(input => z.object({
    landmarkId: z.string().uuid(), action: z.enum(["remove", "cover", "reorder", "clear_cover"]),
    imageId: z.string().uuid().optional(), ids: z.array(z.string().uuid()).max(500).optional(),
  }).parse(input)).handler(async ({ context, data }) => {
    const { data: allowed, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "super_admin" });
    if (roleError || !allowed) throw new Error("Only Super Admin may manage landmark photographs");
    const { error } = await context.supabase.rpc("manage_landmark_photos", {
      _landmark_id: data.landmarkId, _action: data.action,
      _payload: { ...(data.imageId ? { image_id: data.imageId } : {}), ...(data.ids ? { ids: data.ids } : {}) },
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });