import { z } from "zod";

export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const photoUploadSchema = z.object({
  landmarkId: z.string().uuid(), imageId: z.string().uuid().optional(),
  mediaId: z.string().uuid(), storagePath: z.string().max(500),
  mimeType: z.enum(PHOTO_TYPES), sizeBytes: z.number().int().min(1).max(MAX_PHOTO_BYTES),
  altEn: z.string().trim().min(2).max(500), altAr: z.string().trim().min(2).max(500),
  credit: z.string().trim().min(2).max(500), license: z.string().trim().min(2).max(500),
  sourceUrl: z.string().url().startsWith("https://").max(2000), asCover: z.boolean(),
});
export function canManageLandmarkPhotos(role: string | null) { return role === "super_admin"; }
export function validatePhotoFile(type: string, size: number) {
  return (PHOTO_TYPES as readonly string[]).includes(type) && size > 0 && size <= MAX_PHOTO_BYTES;
}
export function matchesPhotoSignature(bytes: Uint8Array, type: string) {
  if (type === "image/jpeg") return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (type === "image/png") return [137, 80, 78, 71, 13, 10, 26, 10].every((value, i) => bytes[i] === value);
  return type === "image/webp" && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
}
export function movePhoto<T extends { id: string }>(photos: T[], id: string, direction: -1 | 1) {
  const next = [...photos]; const index = next.findIndex(p => p.id === id); const target = index + direction;
  const current = next[index]; const neighbor = next[target];
  if (!current || !neighbor) return next;
  next[index] = neighbor; next[target] = current; return next;
}