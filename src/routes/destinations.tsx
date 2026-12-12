import { Photo } from "@/components/Photo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { contentQuery, usePublicContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";
import { text } from "@/lib/types";
import { seo } from "@/lib/seo";
import { PageIntro } from "@/components/SectionHeading";
export const Route = createFileRoute("/destinations")({ loader: ({ context }) => context.queryClient.ensureQueryData(contentQuery), head: () => ({ meta: seo("Destinations | LUJJA", "Discover countries and cities through their culture, history and landmarks.") }), component: Destinations });
function Destinations() { const { countries } = usePublicContent(); const { locale, t } = useLanguage(); return <main id="main-content"><PageIntro eyebrow={t("destinations.kicker")} title={t("destinations.title")} text={t("destinations.text")} /><div className="shell grid gap-x-7 gap-y-14 pb-24 md:grid-cols-2 lg:grid-cols-3">{countries.map((country) => <Link key={country.id} to="/destinations/$slug" params={{ slug: country.slug }} className="group"><div className="image-zoom aspect-[4/3] overflow-hidden rounded-sm bg-secondary"><Photo src={country.cover_image_url ?? undefined} alt={text(locale, country.name_en, country.name_ar)} loading="lazy" className="h-full w-full object-cover" /></div><h2 className="mt-5 font-display text-4xl group-hover:text-accent">{text(locale, country.name_en, country.name_ar)}</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">{text(locale, country.description_en, country.description_ar)}</p><p className="mt-4 text-xs font-bold uppercase tracking-wider text-accent">{t("action.view")}</p></Link>)}</div></main>; }
