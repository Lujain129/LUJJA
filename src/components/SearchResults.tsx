import { ArrowUpRight, Search } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { matchesSearch } from "@/lib/content";
import { useLanguage } from "@/lib/language";
import { text, type PublicContent } from "@/lib/types";

export function SearchResults({ content, query, onNavigate }: { content: PublicContent; query: string; onNavigate?: (() => void) | undefined }) {
  const { locale, t } = useLanguage();
  const landmarks = content.landmarks.filter((item) => matchesSearch(query, item.name_en, item.name_ar, item.intro_en, item.intro_ar, item.city.name_en, item.city.name_ar, item.city.country?.name_en, item.city.country?.name_ar));
  const countries = content.countries.filter((item) => matchesSearch(query, item.name_en, item.name_ar, item.description_en, item.description_ar));
  const cities = content.cities.filter((item) => matchesSearch(query, item.name_en, item.name_ar, item.description_en, item.description_ar));
  const stories = content.stories.filter((item) => matchesSearch(query, item.title_en, item.title_ar, item.excerpt_en, item.excerpt_ar, item.content_en, item.content_ar));
  const tours = content.tours.filter((item) => matchesSearch(query, item.name_en, item.name_ar, item.description_en, item.description_ar, item.operator_name));
  const total = landmarks.length + countries.length + cities.length + stories.length + tours.length;
  if (!query.trim()) return <div className="py-16 text-center text-muted-foreground"><Search className="mx-auto mb-4" /><p>{t("search.placeholder")}</p></div>;
  if (!total) return <p className="py-16 text-center text-muted-foreground">{t("search.empty")}</p>;
  return <div className="grid gap-8 md:grid-cols-2">
    <ResultGroup title={t("search.landmarks")} items={landmarks.map((item) => ({ id: item.id, to: "/landmarks/$slug", params: { slug: item.slug }, title: text(locale, item.name_en, item.name_ar), subtitle: text(locale, item.city.name_en, item.city.name_ar) }))} onNavigate={onNavigate} />
    <ResultGroup title={t("search.destinations")} items={[...countries, ...cities].map((item) => ({ id: item.id, to: "/destinations/$slug", params: { slug: item.slug }, title: text(locale, item.name_en, item.name_ar), subtitle: item.description_en ? text(locale, item.description_en, item.description_ar) : "" }))} onNavigate={onNavigate} />
    <ResultGroup title={t("search.stories")} items={stories.map((item) => ({ id: item.id, to: "/stories/$slug", params: { slug: item.slug }, title: text(locale, item.title_en, item.title_ar), subtitle: text(locale, item.category.name_en, item.category.name_ar) }))} onNavigate={onNavigate} />
    <ResultGroup title={t("search.tours")} items={tours.map((item) => ({ id: item.id, to: "/tours", params: {}, title: text(locale, item.name_en, item.name_ar), subtitle: item.operator_name }))} onNavigate={onNavigate} />
  </div>;
}
type Item = { id: string; to: string; params: Record<string, string>; title: string; subtitle: string };
function ResultGroup({ title, items, onNavigate }: { title: string; items: Item[]; onNavigate?: (() => void) | undefined }) {
  if (!items.length) return null;
  return <section><h2 className="mb-3 border-b border-border pb-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">{title} · {items.length}</h2><div className="divide-y divide-border">{items.map((item) => <Link key={item.id} to={item.to} params={item.params} onClick={onNavigate} className="group flex items-center justify-between gap-4 py-4"><span><span className="block font-display text-xl group-hover:text-accent">{item.title}</span><span className="mt-1 line-clamp-1 block text-xs text-muted-foreground">{item.subtitle}</span></span><ArrowUpRight size={17} className="shrink-0 rtl:-scale-x-100" /></Link>)}</div></section>;
}
