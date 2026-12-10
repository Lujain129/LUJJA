import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { PublicContent } from "./types";

function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Public content service is not configured");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
}

export const getPublicContent = createServerFn({ method: "GET" }).handler(async (): Promise<PublicContent> => {
  const db = publicClient();
  const [countries, cities, categories, landmarks, stories, storyCategories, tours, sources, visitorInfo, landmarkImages, storyImages, storyLandmarks] = await Promise.all([
    db.from("countries").select("*").eq("published", true).order("name_en").limit(500),
    db.from("cities").select("*, country:countries!inner(slug,name_en,name_ar)").eq("published", true).order("name_en").limit(500),
    db.from("categories").select("*").eq("published", true).order("name_en").limit(500),
    db.from("landmarks").select("*, city:cities!inner(*,country:countries!inner(slug,name_en,name_ar)), category:categories!inner(*)").eq("status", "published").order("created_at", { ascending: false }).limit(500),
    db.from("stories").select("*, category:story_categories!inner(*)").eq("status", "published").order("published_at", { ascending: false }).limit(500),
    db.from("story_categories").select("*").eq("published", true).order("name_en").limit(500),
    db.from("tours").select("*, landmark:landmarks!inner(slug,name_en,name_ar)").eq("status", "published").order("created_at", { ascending: false }).limit(500),
    db.from("content_sources").select("*").limit(1000),
    db.from("visitor_info").select("*").limit(1000),
    db.from("landmark_images").select("*").order("sort_order").limit(1000),
    db.from("story_images").select("*").order("sort_order").limit(1000),
    db.from("story_landmarks").select("*").limit(1000),
  ]);
  const results = { countries, cities, categories, landmarks, stories, storyCategories, tours, sources, visitorInfo, landmarkImages, storyImages, storyLandmarks };
  for (const [name, result] of Object.entries(results)) {
    if (result.error) throw new Error(`Unable to load ${name}: ${result.error.message}`);
  }
  return {
    countries: countries.data ?? [], cities: (cities.data ?? []) as PublicContent["cities"], categories: categories.data ?? [],
    landmarks: (landmarks.data ?? []) as PublicContent["landmarks"], stories: (stories.data ?? []) as PublicContent["stories"],
    storyCategories: (storyCategories.data ?? []) as PublicContent["storyCategories"], tours: (tours.data ?? []) as PublicContent["tours"], sources: (sources.data ?? []) as PublicContent["sources"],
    visitorInfo: visitorInfo.data ?? [], landmarkImages: landmarkImages.data ?? [], storyImages: storyImages.data ?? [], storyLandmarks: storyLandmarks.data ?? [],
  };
});
