import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";
import { seo } from "@/lib/seo";
import { Button,ButtonLink } from "@/components/ui/button";
export const Route=createFileRoute("/admin-setup")({head:()=>({meta:seo("Accept admin invitation | LUJJA","Activate an existing LUJJA editorial invitation with your verified email account.")}),component:Setup});
function Setup(){const {user,role,refresh}=useAuth();const {locale,t}=useLanguage();const [message,setMessage]=useState("");async function claim(){const {error}=await supabase.rpc("claim_admin_invite");if(error)setMessage(error.message);else{await refresh();setMessage(t("admin.saved"));}}return <main id="main-content" className="shell min-h-[65vh] py-20"><p className="eyebrow">LUJJA</p><h1 className="font-display mt-5 text-5xl">{t("admin.setup")}</h1><p className="mt-6 max-w-lg text-sm leading-7 text-muted-foreground">{locale==="ar"?"سجّل حساباً باستخدام البريد المدعو، وأكّد البريد، ثم اقبل الدعوة هنا.":"Register using the invited email, confirm your email address, then accept the invitation here."}</p><div className="mt-8">{role?<ButtonLink to="/admin">{t("nav.admin")}</ButtonLink>:user?<Button onClick={claim}>{t("admin.claim")}</Button>:<ButtonLink to="/auth">{t("auth.signup")}</ButtonLink>}</div>{message&&<p role="status" className="mt-6">{message}</p>}</main>;}
