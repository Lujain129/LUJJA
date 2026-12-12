import { describe,it,expect } from "vitest";
import { canPublish,canSave,safeRedirect,registrationSchema } from "@/lib/validation";
import { normalizeSearch,matchesSearch } from "@/lib/content";
import {validateEditorial} from "@/lib/editorial";
describe('LUJJA account and editorial rules',()=>{
 it('requires a verified signed-in account to save',()=>{expect(canSave(true,true)).toBe(true);expect(canSave(false,true)).toBe(false);expect(canSave(true,false)).toBe(false);});
 it('only lets Super Admin publish, not Editor',()=>{expect(canPublish('super_admin')).toBe(true);expect(canPublish('editor')).toBe(false);expect(canPublish(null)).toBe(false);});
 it('requires matching registration passwords',()=>{expect(registrationSchema.safeParse({full_name:'Lujja Reader',email:'reader@example.com',password:'a-safe-password',confirm:'different-password'}).success).toBe(false);});
 it('rejects off-site post-login redirects',()=>{expect(safeRedirect('//evil.example')).toBe('/account');expect(safeRedirect('https://evil.example')).toBe('/account');expect(safeRedirect('/collection')).toBe('/collection');});
 it('matches Arabic despite vowel marks and alif forms',()=>{expect(normalizeSearch('أَثينا')).toBe(normalizeSearch('اثينا'));expect(matchesSearch('الدرعية','Diriyah','الدِّرْعِيَّة')).toBe(true);});
 it('searches either language against the same record',()=>{expect(matchesSearch('petra','Petra','البتراء')).toBe(true);expect(matchesSearch('البتراء','Petra','البتراء')).toBe(true);expect(matchesSearch('not-a-place','Petra','البتراء')).toBe(false);});
 it('rejects invented or invalid coordinates outside geographic ranges',()=>{expect(()=>validateEditorial('landmarks',{latitude:91,longitude:46})).toThrow();expect(()=>validateEditorial('landmarks',{latitude:24,longitude:181})).toThrow();});
 it('rejects insecure external booking URLs',()=>{expect(()=>validateEditorial('tours',{booking_url:'javascript:alert(1)'})).toThrow();expect(validateEditorial('tours',{booking_url:'https://example.org/tour'})).toEqual({booking_url:'https://example.org/tour'});});
 it('strips status and role fields from submitted content',()=>{expect(validateEditorial('stories',{title_en:'A story',status:'published',role:'super_admin'})).toEqual({title_en:'A story'});});
});
