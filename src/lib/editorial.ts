import { z } from "zod";
export type EditableTable = "landmarks" | "stories" | "tours" | "countries" | "cities" | "categories" | "story_categories";
export const editableTables = ["landmarks","stories","tours","countries","cities","categories","story_categories"] as const;
export const tableSchema=z.enum(editableTables);
export const inputText=z.string().trim().max(30000);
export const fields:Record<EditableTable,string[]>={
 landmarks:["slug","city_id","category_id","name_en","name_ar","intro_en","intro_ar","history_en","history_ar","architecture_en","architecture_ar","cultural_significance_en","cultural_significance_ar","latitude","longitude","experience_type","address_en","address_ar","hidden_gem","featured","cover_image_url","cover_image_alt_en","cover_image_alt_ar","image_credit","image_license","image_source_url"],
 stories:["slug","category_id","title_en","title_ar","excerpt_en","excerpt_ar","content_en","content_ar","author_name","featured","cover_image_url","cover_image_alt_en","cover_image_alt_ar","image_credit","image_license","image_source_url"],
 tours:["slug","landmark_id","name_en","name_ar","description_en","description_ar","operator_name","duration_en","duration_ar","language_en","language_ar","price_text_en","price_text_ar","availability_en","availability_ar","booking_url","last_verified_at","featured"],
 countries:["slug","name_en","name_ar","description_en","description_ar","cultural_intro_en","cultural_intro_ar","cover_image_url","image_credit"],
 cities:["slug","country_id","name_en","name_ar","description_en","description_ar","cover_image_url","image_credit"],
 categories:["slug","name_en","name_ar","description_en","description_ar"],
 story_categories:["slug","name_en","name_ar","kind"],
};
export function validateEditorial(table:EditableTable,payload:Record<string,unknown>){const clean:Record<string,string|number|boolean|null>={};for(const f of fields[table]){const v=payload[f];if(v===undefined)continue;if(f==="latitude"||f==="longitude"){clean[f]=z.coerce.number().min(f==="latitude"?-90:-180).max(f==="latitude"?90:180).parse(v);}else if(f==="featured"||f==="hidden_gem"){clean[f]=z.boolean().parse(v);}else if(f.endsWith("_id")){clean[f]=z.string().uuid().parse(v);}else{const str=inputText.parse(v??"");if(f==="slug")z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(160).parse(str);const managedPhoto=f==="cover_image_url"&&/^\/api\/public\/media\/[0-9a-f-]{36}$/.test(str);if((f.endsWith("_url")||f==="booking_url")&&str&&!str.startsWith("/__l5e/")&&!managedPhoto)z.string().url().startsWith("https://").parse(str);clean[f]=str||null;}}return clean;}
export function entityType(table:EditableTable){return table==="landmarks"?"landmark":table==="stories"?"story":"tour";}
