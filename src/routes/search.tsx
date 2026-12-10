import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { contentQuery, usePublicContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";
import { seo } from "@/lib/seo";
import { SearchResults } from "@/components/SearchResults";
export const Route = createFileRoute("/search")({ validateSearch: (search): { q?: string } => typeof search["q"] === "string" ? { q: search["q"].slice(0, 120) } : {}, loader: ({ context }) => context.queryClient.ensureQueryData(contentQuery), head: () => ({ meta: seo("Search | LUJJA", "Search landmarks, destinations, stories and guided experiences in Arabic and English.") }), component: SearchPage });
function SearchPage() { const initial = Route.useSearch().q ?? ""; const [query, setQuery] = useState(initial); const content = usePublicContent(); const { t } = useLanguage(); return <main id="main-content" className="shell min-h-[70vh] py-16"><p className="eyebrow">{t("nav.search")}</p><h1 className="editorial-title mt-5 text-5xl sm:text-7xl">{t("search.title")}</h1><input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("search.placeholder")} className="mt-10 w-full border-b border-foreground/30 bg-transparent py-5 font-display text-2xl outline-none focus:border-accent sm:text-4xl" /><div className="mt-10"><SearchResults content={content} query={query} /></div></main>; }
