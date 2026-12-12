import { useState } from "react";
import { ImageOff } from "lucide-react";
import type { ImgHTMLAttributes } from "react";
import { useLanguage } from "@/lib/language";
export function Photo({src,alt,className,...props}:ImgHTMLAttributes<HTMLImageElement>){const [failed,setFailed]=useState(false);const {locale}=useLanguage();if(!src||failed)return <div className={className+" flex items-center justify-center bg-secondary text-muted-foreground"} role="img" aria-label={locale==='ar'?'الصورة غير متاحة':'Photograph unavailable'}><div className="p-6 text-center"><ImageOff className="mx-auto" size={24}/><p className="mt-3 text-xs">{locale==='ar'?'الصورة غير متاحة':'Photograph unavailable'}</p></div></div>;return <img src={src} alt={alt??''} className={className} onError={()=>setFailed(true)} {...props}/>;}
