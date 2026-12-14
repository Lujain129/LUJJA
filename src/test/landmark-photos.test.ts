import { describe, expect, it } from "vitest";
import { canManageLandmarkPhotos, matchesPhotoSignature, movePhoto, photoUploadSchema, validatePhotoFile } from "@/lib/landmark-photos";

describe("LUJJA landmark photo rules", () => {
  it("requires Super Admin approval for live photograph management", () => {
    expect(canManageLandmarkPhotos("super_admin")).toBe(true);
    expect(canManageLandmarkPhotos("editor")).toBe(false);
    expect(canManageLandmarkPhotos(null)).toBe(false);
  });
  it("accepts JPEG PNG WebP up to 8 MB but rejects other or oversized files", () => {
    expect(validatePhotoFile("image/jpeg", 8388608)).toBe(true);
    expect(validatePhotoFile("image/png", 100)).toBe(true);
    expect(validatePhotoFile("image/webp", 100)).toBe(true);
    expect(validatePhotoFile("image/jpeg", 8388609)).toBe(false);
    expect(validatePhotoFile("image/svg+xml", 100)).toBe(false);
    expect(validatePhotoFile("image/jpeg", 0)).toBe(false);
  });
  it("rejects a file disguised as a photograph", () => {
    expect(matchesPhotoSignature(new Uint8Array([255,216,255]),"image/jpeg")).toBe(true);
    expect(matchesPhotoSignature(new TextEncoder().encode("<script>"),"image/jpeg")).toBe(false);
  });
  it("reorders without losing any existing gallery photograph", () => {
    const photos=[{id:"first"},{id:"second"},{id:"third"}];
    expect(movePhoto(photos,"second",-1).map(p=>p.id)).toEqual(["second","first","third"]);
    expect(movePhoto(photos,"second",1).map(p=>p.id)).toEqual(["first","third","second"]);
    expect(movePhoto(photos,"first",-1)).toEqual(photos);
    expect(photos.map(p=>p.id)).toEqual(["first","second","third"]);
  });
  it("requires bilingual descriptions, rights and a secure source", () => {
    const photo={landmarkId:"11111111-1111-4111-8111-111111111111",mediaId:"22222222-2222-4222-8222-222222222222",storagePath:"owner/photo.jpg",mimeType:"image/jpeg",sizeBytes:100,altEn:"Courtyard",altAr:"الفناء",credit:"Photographer",license:"Owned",sourceUrl:"https://example.org/photo",asCover:true};
    expect(photoUploadSchema.safeParse(photo).success).toBe(true);
    expect(photoUploadSchema.safeParse({...photo,altAr:""}).success).toBe(false);
    expect(photoUploadSchema.safeParse({...photo,license:""}).success).toBe(false);
    expect(photoUploadSchema.safeParse({...photo,sourceUrl:"javascript:alert(1)"}).success).toBe(false);
  });
});