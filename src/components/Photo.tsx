import { useState } from "react";
import { Landmark } from "lucide-react";
import type { ImgHTMLAttributes } from "react";
import { useLanguage } from "@/lib/language";
export function Photo({src,alt,className,...props}:ImgHTMLAttributes<HTMLImageElement>){const [failedSrc,setFailedSrc]=useState<string>();const {locale}=useLanguage();if(!src||failedSrc===src)return <div className={className+" photo-placeholder flex items-center justify-center"} role="img" aria-label={locale==='ar'?'الصورة غير متاحة':'Photograph unavailable'}><div className="flex flex-col items-center p-6 text-center"><div className="photo-placeholder-mark"><Landmark size={28} strokeWidth={1}/></div><p className="mt-5 text-xs">{locale==='ar'?'الصورة غير متاحة':'Photograph unavailable'}</p><span className="mt-2 text-[10px] font-semibold tracking-widest">LUJJA</span></div></div>;return <img src={src} alt={alt??''} className={className} {...props} onError={()=>setFailedSrc(src)}/>;}
