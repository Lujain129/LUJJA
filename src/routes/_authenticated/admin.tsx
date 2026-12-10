import {createFileRoute} from "@tanstack/react-router";
import {supabase} from "@/integrations/supabase/client";
import {seo} from "@/lib/seo";
import {AdminWorkspace} from "@/components/AdminWorkspace";
export const Route=createFileRoute("/_authenticated/admin")({beforeLoad:async()=>{const {data,error}=await supabase.from("user_roles").select("role");if(error||!data?.length)throw new Error("This account does not have editorial access. / هذا الحساب لا يملك صلاحية التحرير.");},head:()=>({meta:seo("Editorial workspace | LUJJA","Manage LUJJA content, reviews, editors, media and settings.")}),component:AdminWorkspace});
