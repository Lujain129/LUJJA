export type Locale = "en" | "ar";
export type ContentStatus = "draft" | "pending_review" | "needs_changes" | "published" | "archived";
export type AppRole = "super_admin" | "editor";

export interface Country {
  id: string; slug: string; name_en: string; name_ar: string;
  description_en: string; description_ar: string; cultural_intro_en: string; cultural_intro_ar: string;
  cover_image_url: string | null; image_credit: string | null; published: boolean;
}
export interface City {
  id: string; country_id: string; slug: string; name_en: string; name_ar: string;
  description_en: string; description_ar: string; cover_image_url: string | null; image_credit: string | null; published: boolean;
  country?: Pick<Country, "slug" | "name_en" | "name_ar"> | undefined;
}
export interface Category { id: string; slug: string; name_en: string; name_ar: string; description_en: string; description_ar: string; published: boolean }
export interface Landmark {
  id: string; city_id: string; category_id: string; slug: string; name_en: string; name_ar: string;
  intro_en: string; intro_ar: string; history_en: string; history_ar: string;
  architecture_en: string; architecture_ar: string; cultural_significance_en: string; cultural_significance_ar: string;
  address_en: string | null; address_ar: string | null; latitude: number; longitude: number;
  experience_type: "history" | "architecture" | "culture" | "nature" | "neighborhood";
  hidden_gem: boolean; featured: boolean; cover_image_url: string | null;
  cover_image_alt_en: string | null; cover_image_alt_ar: string | null;
  image_credit: string | null; image_license: string | null; image_source_url: string | null;
  status: ContentStatus; published_at: string | null; created_at: string; updated_at: string;
  city: City; category: Category;
}
export interface StoryCategory { id: string; slug: string; name_en: string; name_ar: string; kind: "historical" | "exploration"; published: boolean }
export interface Story {
  id: string; category_id: string; slug: string; title_en: string; title_ar: string;
  excerpt_en: string; excerpt_ar: string; content_en: string; content_ar: string; author_name: string;
  cover_image_url: string | null; cover_image_alt_en: string | null; cover_image_alt_ar: string | null;
  image_credit: string | null; image_license: string | null; image_source_url: string | null;
  featured: boolean; status: ContentStatus; published_at: string | null; created_at: string; updated_at: string;
  category: StoryCategory;
}
export interface Tour {
  id: string; landmark_id: string; slug: string; name_en: string; name_ar: string;
  description_en: string; description_ar: string; operator_name: string; duration_en: string; duration_ar: string;
  language_en: string; language_ar: string; price_text_en: string | null; price_text_ar: string | null;
  availability_en: string | null; availability_ar: string | null; booking_url: string; last_verified_at: string;
  status: ContentStatus; featured: boolean; landmark: Pick<Landmark, "slug" | "name_en" | "name_ar">;
}
export interface ContentSource {
  id: string; entity_type: "landmark" | "story" | "tour"; entity_id: string; source_title: string;
  url: string; source_type: string; supported_claims_en: string; supported_claims_ar: string; verified_at: string;
}
export interface VisitorInfo {
  landmark_id: string; opening_hours_en: string | null; opening_hours_ar: string | null;
  ticket_price_en: string | null; ticket_price_ar: string | null; suggested_duration_en: string | null;
  suggested_duration_ar: string | null; official_website: string | null;
  accessibility_en: string | null; accessibility_ar: string | null; verified_at: string | null;
}
export interface GalleryImage { id: string; landmark_id?: string; story_id?: string; url: string; alt_en: string; alt_ar: string; credit: string; license: string; source_url: string; sort_order: number }
export interface StoryLandmark { story_id: string; landmark_id: string }
export interface PublicContent {
  countries: Country[]; cities: City[]; categories: Category[]; landmarks: Landmark[];
  stories: Story[]; storyCategories: StoryCategory[]; tours: Tour[]; sources: ContentSource[];
  visitorInfo: VisitorInfo[]; landmarkImages: GalleryImage[]; storyImages: GalleryImage[]; storyLandmarks: StoryLandmark[];
}
export function text(locale: Locale, en: string | null | undefined, ar: string | null | undefined) {
  return (locale === "ar" ? ar : en) ?? "";
}
