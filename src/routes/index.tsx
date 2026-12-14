import { Photo } from "@/components/Photo";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import { contentQuery, usePublicContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";
import { text } from "@/lib/types";
import { seo } from "@/lib/seo";
import { ButtonLink } from "@/components/ui/button";
import { LandmarkCard, StoryCard } from "@/components/Cards";
import { LazyWorldMap } from "@/components/LazyWorldMap";
import { SectionHeading } from "@/components/SectionHeading";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(contentQuery),
  head: ({ loaderData }) => ({ meta: seo("LUJJA | Beyond the Surface", "A bilingual cultural atlas of landmarks, hidden gems, stories and verified guided experiences.", loaderData?.landmarks.find((item) => item.slug === "at-turaif")?.cover_image_url) }),
  component: Home,
});

function Home() {
  const content = usePublicContent();
  const { locale, t } = useLanguage();
  const [selected, setSelected] = useState<string>();
  const hero = content.landmarks.find((item) => item.slug === "at-turaif") ?? content.landmarks[0];
  const selectedPlace = content.landmarks.find((item) => item.id === selected);
  if (!hero) return null;
  const featured = [...content.landmarks].filter((item) => item.featured && item.cover_image_url).sort((a,b)=>Number(b.city.country?.slug==="saudi-arabia")-Number(a.city.country?.slug==="saudi-arabia")).slice(0, 6);
  const gems = content.landmarks.filter((item) => item.hidden_gem).slice(0, 3);
  return <main id="main-content">
    <section className="relative flex min-h-[calc(100svh-9rem)] items-end overflow-hidden bg-primary">
      <Photo src={hero.cover_image_url ?? undefined} alt={text(locale, hero.cover_image_alt_en, hero.cover_image_alt_ar)} className="absolute inset-0 h-full w-full object-cover" />
      <div className="hero-overlay absolute inset-0" />
      <div className="shell relative z-10 pb-14 pt-36 text-primary-foreground sm:pb-20">
        <p className="eyebrow reveal-up !text-primary-foreground">LUJJA · {t("home.kicker")}</p>
        <h1 className="editorial-title reveal-up mt-7 max-w-5xl text-6xl sm:text-8xl lg:text-9xl">{t("brand.tagline")}</h1>
        <div className="mt-8 flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between"><p className="max-w-xl text-base leading-8 text-primary-foreground/80">{t("home.intro")}</p><ButtonLink to="/explore" variant="hero" size="lg">{t("action.explore")}<ArrowUpRight className="rtl:-scale-x-100" size={18} /></ButtonLink></div>
      </div>
      <ArrowDown className="absolute bottom-6 end-6 hidden text-primary-foreground/60 lg:block" size={20} />
    </section>
    <section className="section-space"><div className="shell"><SectionHeading eyebrow={t("nav.explore")} title={t("home.mapTitle")} text={t("home.mapText")} /><div className="relative overflow-hidden rounded-sm shadow-[var(--shadow-editorial)]"><div className="map-height"><LazyWorldMap landmarks={content.landmarks} selectedId={selected} onSelect={setSelected} compact /></div>{selectedPlace && <div className="absolute bottom-5 start-5 max-w-xs bg-background p-5 shadow-[var(--shadow-editorial)]"><p className="eyebrow">{text(locale, selectedPlace.city.name_en, selectedPlace.city.name_ar)}</p><h3 className="mt-2 font-display text-2xl">{text(locale, selectedPlace.name_en, selectedPlace.name_ar)}</h3><ButtonLink to={`/landmarks/${selectedPlace.slug}`} variant="ghost" size="sm" className="mt-2 px-0">{t("action.view")}<ArrowUpRight size={15} /></ButtonLink></div>}</div></div></section>
    <section className="bg-turquoise/15"><div className="shell section-space"><SectionHeading title={t("home.destinations")} /><div className="grid gap-5 md:grid-cols-3">{[...content.countries].sort((a,b)=>Number(b.slug==="saudi-arabia")-Number(a.slug==="saudi-arabia")).filter(x=>x.cover_image_url).slice(0, 3).map((country, index) => <a key={country.id} href={`/destinations/${country.slug}`} className="image-zoom group relative block min-h-96 overflow-hidden rounded-sm"><Photo src={country.cover_image_url ?? undefined} alt={text(locale, country.name_en, country.name_ar)} loading="lazy" className="absolute inset-0 h-full w-full object-cover" /><div className="hero-overlay absolute inset-0" /><div className="absolute inset-x-0 bottom-0 p-6 text-primary-foreground"><p className="text-xs tracking-widest">0{index + 1}</p><h3 className="mt-2 font-display text-4xl">{text(locale, country.name_en, country.name_ar)}</h3><p className="mt-2 line-clamp-2 text-sm text-primary-foreground/75">{text(locale, country.description_en, country.description_ar)}</p></div></a>)}</div></div></section>
    <section className="shell section-space"><SectionHeading title={t("home.landmarks")} action={<ButtonLink to="/explore" variant="outline">{t("action.viewAll")}<ArrowUpRight size={16} /></ButtonLink>} /><div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{featured.map((item) => <LandmarkCard key={item.id} landmark={item} />)}</div></section>
    <section className="bg-primary text-primary-foreground"><div className="shell section-space"><SectionHeading title={t("home.gems")} text={t("home.gemsText")} /><div className="grid gap-8 md:grid-cols-3">{gems.map((item) => <div key={item.id} className="[&_h3]:text-primary-foreground [&_p]:text-primary-foreground/80"><LandmarkCard landmark={item} /></div>)}</div></div></section>
    <section className="shell section-space"><SectionHeading title={t("home.stories")} action={<ButtonLink to="/stories" variant="outline">{t("action.viewAll")}<ArrowUpRight size={16} /></ButtonLink>} /><div className="grid gap-x-7 gap-y-12 md:grid-cols-2">{content.stories.slice(0, 4).map((story) => <StoryCard key={story.id} story={story} />)}</div></section>
    {content.tours.length > 0 && <section className="border-y border-border bg-card"><div className="shell section-space"><SectionHeading title={t("home.tours")} text={t("home.toursText")} action={<ButtonLink to="/tours" variant="accent">{t("action.viewAll")}<ArrowUpRight size={16} /></ButtonLink>} />{content.tours.slice(0, 1).map((tour) => <div key={tour.id} className="grid items-center gap-8 border-t border-border pt-8 md:grid-cols-[1fr_auto]"><div><p className="flex items-center gap-2 text-xs text-muted-foreground"><MapPin size={14} />{text(locale, tour.landmark.name_en, tour.landmark.name_ar)}</p><h3 className="mt-3 max-w-3xl font-display text-3xl">{text(locale, tour.name_en, tour.name_ar)}</h3><p className="mt-3 text-sm text-muted-foreground">{tour.operator_name} · {text(locale, tour.duration_en, tour.duration_ar)}</p></div><a href={tour.booking_url} target="_blank" rel="noreferrer" className="text-sm font-bold text-accent underline underline-offset-8">{t("action.book")}</a></div>)}</div></section>}
  </main>;
}
