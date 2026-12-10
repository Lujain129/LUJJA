import {createFileRoute} from "@tanstack/react-router";
import {createClient} from "@supabase/supabase-js";
import {z} from "zod";
export const Route=createFileRoute("/api/public/media/$id")({server:{handlers:{GET:async({params})=>{
 const id=z.string().uuid().safeParse(params.id);if(!id.success)return new Response("Not found",{status:404});
 const url=process.env['SUPABASE_URL'];const key=process.env['SUPABASE_PUBLISHABLE_KEY'];if(!url||!key)return new Response("Unavailable",{status:503});
 const db=createClient(url,key,{auth:{persistSession:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(key.startsWith('sb_'))h.delete('Authorization');h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
 const {data,error}=await db.from('media_library').select('storage_path,mime_type').eq('id',id.data).eq('is_public',true).maybeSingle();if(error||!data)return new Response("Not found",{status:404});
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const result=await supabaseAdmin.storage.from('lujja-media').download(data['storage_path']);if(result.error||!result.data)return new Response("Unavailable",{status:404});
 return new Response(result.data,{headers:{'Content-Type':data['mime_type'],'Cache-Control':'public, max-age=3600','X-Content-Type-Options':'nosniff'}});
}}}});
