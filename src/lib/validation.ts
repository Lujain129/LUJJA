import { z } from "zod";
export const emailSchema = z.string().trim().email().max(255);
export const passwordSchema = z.string().min(8).max(128);
export const profileSchema = z.object({ full_name: z.string().trim().min(2).max(100), preferred_language: z.enum(["en", "ar"]) });
export const registrationSchema = z.object({ full_name: z.string().trim().min(2).max(100), email: emailSchema, password: passwordSchema, confirm: z.string() }).refine((data) => data.password === data.confirm, { message: "Passwords must match / يجب تطابق كلمتي المرور", path: ["confirm"] });
export function safeRedirect(value: unknown): string { return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") ? value : "/account"; }
export function canSave(verified: boolean, signedIn: boolean) { return signedIn && verified; }
export function canPublish(role: string | null) { return role === "super_admin"; }
