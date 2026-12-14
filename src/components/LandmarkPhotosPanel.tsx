import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, ImagePlus, RefreshCw, Star, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";
import { movePhoto, validatePhotoFile } from "@/lib/landmark-photos";
import { manageLandmarkPhotos, uploadLandmarkPhoto } from "@/lib/landmark-photos.functions";
import { Button } from "./ui/button";
import { Photo } from "./Photo";

type Row = Record<string, unknown>;
const value = (v: unknown) => v == null ? "" : String(v);
export function LandmarkPhotosPanel({ landmark, images, refresh }: { landmark: Row; images: Row[]; refresh: () => Promise<void> }) {
  const { locale } = useLanguage(); const { user } = useAuth();
  const copy = (en: string, ar: string) => locale === "ar" ? ar : en;
  const upload = useServerFn(uploadLandmarkPhoto); const manage = useServerFn(manageLandmarkPhotos);
  const [busy, setBusy] = useState(false); const [replace, setReplace] = useState<Row | null>(null);
  const [asCover, setAsCover] = useState(false); const [owned, setOwned] = useState(false);
  const formRef = useRef<HTMLFormElement>(null); const landmarkId = value(landmark['id']);
  const photos = [...images].filter(i => i['landmark_id'] === landmarkId).sort((a,b) => Number(a['sort_order'])-Number(b['sort_order']));
  async function run(action: () => Promise<unknown>) {
    setBusy(true); try { await action(); await refresh(); toast.success(copy("Photographs updated", "تم تحديث الصور")); }
    catch (err) { toast.error(copy(err instanceof Error ? err.message : "Could not update photographs", "تعذّر تحديث الصور. تحقق من بيانات الصورة وصلاحياتك.")); }
    finally { setBusy(false); }
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (!user) return;
    const form = e.currentTarget; const fields = new FormData(form); const file = fields.get("file");
    if (!(file instanceof File) || !validatePhotoFile(file.type, file.size)) { toast.error(copy("Choose a JPEG, PNG or WebP image up to 8 MB", "اختر صورة JPEG أو PNG أو WebP لا تتجاوز ٨ ميغابايت")); return; }
    try { const bitmap = await createImageBitmap(file); bitmap.close(); } catch { toast.error(copy("This file cannot be read as an image", "تعذّر قراءة الملف كصورة")); return; }
    await run(async () => {
      const path = user.id + "/" + crypto.randomUUID() + "." + (file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp");
      const { error } = await supabase.storage.from("lujja-media").upload(path, file, { contentType: file.type, upsert: false });
      if (error) throw error;
      try {
        await upload({ data: { landmarkId, ...(replace ? { imageId: value(replace['id']) } : {}),
          mediaId: crypto.randomUUID(), storagePath: path, mimeType: file.type as "image/jpeg" | "image/png" | "image/webp", sizeBytes: file.size,
          altEn: value(fields.get("alt_en")), altAr: value(fields.get("alt_ar")), credit: value(fields.get("credit")),
          license: owned ? "All rights reserved — photographer-owned" : value(fields.get("license")),
          sourceUrl: owned ? window.location.origin + "/landmarks/" + value(landmark['slug']) : value(fields.get("source_url")), asCover,
        } });
      } catch (err) { await supabase.storage.from("lujja-media").remove([path]); throw err; }
      form.reset(); setReplace(null); setOwned(false); setAsCover(false);
    });
  }
  function prepare(row: Row | null, cover: boolean) { setReplace(row); setAsCover(cover); formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }
  return <section className="mt-6">
    <div className="grid items-start gap-7 md:grid-cols-[16rem_1fr]">
      <Photo src={value(landmark['cover_image_url']) || undefined} alt={value(landmark[locale === "ar" ? 'cover_image_alt_ar' : 'cover_image_alt_en'])} className="aspect-[4/3] w-full rounded-sm object-cover" />
      <div><h3 className="font-display text-3xl">{copy("Cover photograph", "صورة الغلاف")}</h3>
        <p className="mt-3 text-sm text-muted-foreground">{value(landmark['image_credit'])}</p>
        <div className="mt-5 flex flex-wrap gap-2"><Button variant="outline" onClick={() => prepare(null, true)} disabled={busy}><ImagePlus size={16}/>{copy("Upload cover", "رفع صورة غلاف")}</Button>
          {Boolean(landmark['cover_image_url']) && <Button variant="ghost" aria-label={copy("Remove cover photograph", "إزالة صورة الغلاف")} title={copy("Remove cover photograph", "إزالة صورة الغلاف")} onClick={() => { if (window.confirm(copy("Remove the cover from this landmark? The original media is retained.", "إزالة الغلاف من المعلم؟ سيُحتفظ بالملف الأصلي."))) void run(() => manage({data:{landmarkId,action:"clear_cover"}})); }} disabled={busy}><Trash2 size={16}/></Button>}</div>
      </div>
    </div>
    <h3 className="mt-10 font-display text-3xl">{copy("Landmark gallery", "معرض صور المعلم")}</h3>
    <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{photos.map((image, index) => {
      const id = value(image['id']); const cover = landmark['cover_image_url'] === image['url'];
      const controls = [
        { icon: ArrowUp, name: copy("Move photograph earlier", "تقديم الصورة"), disabled: index === 0, action: () => manage({data:{landmarkId,action:"reorder",ids:movePhoto(photos.map(p => ({...p,id:value(p['id'])})),id,-1).map(p=>p.id)}}) },
        { icon: ArrowDown, name: copy("Move photograph later", "تأخير الصورة"), disabled: index === photos.length-1, action: () => manage({data:{landmarkId,action:"reorder",ids:movePhoto(photos.map(p=>({...p,id:value(p['id'])})),id,1).map(p=>p.id)}}) },
        { icon: Star, name: copy("Set as cover", "تعيين كغلاف"), disabled: cover, action: () => manage({data:{landmarkId,action:"cover",imageId:id}}) },
      ];
      return <figure key={id} className="min-w-0" data-photo-id={id}>
        <Photo src={value(image['url'])} alt={value(image[locale === "ar" ? 'alt_ar' : 'alt_en'])} className="aspect-[4/3] w-full rounded-sm object-cover"/>
        <figcaption className="mt-3 break-words text-sm">{value(image[locale === "ar" ? 'alt_ar' : 'alt_en'])}{cover && <span className="ms-2 text-xs font-semibold text-primary">{copy("Cover", "الغلاف")}</span>}</figcaption>
        <p className="mt-1 text-xs text-muted-foreground">{value(image['credit'])}</p>
        <div className="mt-3 flex flex-wrap gap-1">{controls.map(c=><Button key={c.name} variant="outline" size="icon" title={c.name} aria-label={c.name} disabled={busy||c.disabled} onClick={()=>void run(c.action)}><c.icon size={15}/></Button>)}
          <Button variant="outline" size="icon" title={copy("Replace photograph", "استبدال الصورة")} aria-label={copy("Replace photograph", "استبدال الصورة")} disabled={busy} onClick={()=>prepare(image,cover)}><RefreshCw size={15}/></Button>
          <Button variant="outline" size="icon" title={copy("Delete landmark photograph", "حذف صورة المعلم")} aria-label={copy("Delete landmark photograph", "حذف صورة المعلم")} disabled={busy} onClick={()=>{if(window.confirm(copy("Remove this photograph from the landmark? Original media remains in the library.", "إزالة الصورة من المعلم؟ يبقى الملف الأصلي في مكتبة الوسائط."))) void run(()=>manage({data:{landmarkId,action:"remove",imageId:id}}));}}><Trash2 size={15}/></Button>
        </div>
      </figure>;
    })}</div>
    <form ref={formRef} key={value(replace?.['id'])} onSubmit={submit} className="mt-10 border-t border-border pt-7">
      <h3 className="font-display text-3xl">{replace ? copy("Replace photograph", "استبدال الصورة") : asCover ? copy("Upload cover", "رفع صورة غلاف") : copy("Add photograph", "إضافة صورة")}</h3>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="text-xs font-semibold sm:col-span-2">{copy("Photograph · JPEG, PNG, WebP · 8 MB maximum", "الصورة · JPEG، PNG، WebP · الحد الأقصى ٨ ميغابايت")}<input name="file" type="file" accept="image/jpeg,image/png,image/webp" required className="mt-3 block w-full"/></label>
        {([['alt_en',copy("Description in English", "الوصف بالإنجليزية")],['alt_ar',copy("Description in Arabic", "الوصف بالعربية")],['credit',copy("Photographer / credit", "المصور / حقوق الصورة")]] as const).map(([key,label])=><label key={key} className="text-xs font-semibold">{label}<input name={key} dir={key==='alt_ar'?'rtl':'ltr'} required minLength={2} maxLength={500} defaultValue={value(replace?.[key])} className="mt-2 h-12 w-full border border-input bg-background px-4 text-sm"/></label>)}
        <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={owned} onChange={e=>setOwned(e.target.checked)} className="size-4 accent-primary"/>{copy("I own this photograph", "أملك حقوق هذه الصورة")}</label>
        {!owned && <>{([['license',copy("License / usage permission", "الترخيص / إذن الاستخدام")],['source_url',copy("Original source URL", "رابط المصدر الأصلي")]] as const).map(([key,label])=><label key={key} className="text-xs font-semibold">{label}<input name={key} type={key==='source_url'?'url':'text'} required minLength={2} maxLength={2000} defaultValue={value(replace?.[key])} className="mt-2 h-12 w-full border border-input bg-background px-4 text-sm"/></label>)}</>}
        <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={asCover} onChange={e=>setAsCover(e.target.checked)} className="size-4 accent-primary"/>{copy("Use as cover photograph", "استخدام الصورة كغلاف")}</label>
      </div><div className="mt-6 flex gap-3"><Button type="submit" disabled={busy}><Upload size={16}/>{busy?copy("Uploading…", "جارٍ الرفع…"):copy("Upload photograph", "رفع الصورة")}</Button>{replace&&<Button variant="ghost" disabled={busy} onClick={()=>prepare(null,false)}>{copy("Cancel replacement", "إلغاء الاستبدال")}</Button>}</div>
    </form>
  </section>;
}