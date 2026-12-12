import { Photo } from "@/components/Photo";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useLanguage } from "@/lib/language";
import { text, type Landmark, type Story } from "@/lib/types";

export function LandmarkCard({ landmark, onFocus }: { landmark: Landmark; onFocus?: () => void }) {
  const { locale, t } = useLanguage();
  return (
    <article className="group flex h-full flex-col" onMouseEnter={onFocus} onFocus={onFocus}>
      <Link to="/landmarks/$slug" params={{ slug: landmark.slug }} className="image-zoom relative block aspect-[4/5] overflow-hidden rounded-sm bg-secondary">
        {landmark.cover_image_url ? <Photo src={landmark.cover_image_url} alt={text(locale, landmark.cover_image_alt_en, landmark.cover_image_alt_ar)} loading="lazy" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center p-8 text-muted-foreground">{t("common.empty")}</div>}
        {landmark.hidden_gem && <span className="absolute start-3 top-3 bg-background px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-foreground">{t("home.gems")}</span>}
      </Link>
      <div className="flex flex-1 flex-col pt-4">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"><MapPin size={12} />{text(locale, landmark.city.name_en, landmark.city.name_ar)}, {text(locale, landmark.city.country?.name_en, landmark.city.country?.name_ar)}</p>
        <Link to="/landmarks/$slug" params={{ slug: landmark.slug }} className="mt-2 flex items-start justify-between gap-3">
          <h3 className="font-display text-2xl leading-tight group-hover:text-accent">{text(locale, landmark.name_en, landmark.name_ar)}</h3>
          <ArrowUpRight className="mt-1 shrink-0 transition-transform group-hover:-translate-y-1 rtl:-scale-x-100" size={19} />
        </Link>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{text(locale, landmark.intro_en, landmark.intro_ar)}</p>
      </div>
    </article>
  );
}

export function StoryCard({ story, horizontal = false }: { story: Story; horizontal?: boolean }) {
  const { locale, t } = useLanguage();
  return (
    <article className={horizontal ? "group grid gap-6 sm:grid-cols-2" : "group"}>
      <Link to="/stories/$slug" params={{ slug: story.slug }} className="image-zoom block aspect-[16/10] overflow-hidden rounded-sm bg-secondary">
        {story.cover_image_url && <Photo src={story.cover_image_url} alt={text(locale, story.cover_image_alt_en, story.cover_image_alt_ar)} loading="lazy" className="h-full w-full object-cover" />}
      </Link>
      <div className="pt-4">
        <p className="eyebrow">{text(locale, story.category.name_en, story.category.name_ar)}</p>
        <Link to="/stories/$slug" params={{ slug: story.slug }}><h3 className="mt-3 font-display text-3xl leading-tight group-hover:text-accent">{text(locale, story.title_en, story.title_ar)}</h3></Link>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">{text(locale, story.excerpt_en, story.excerpt_ar)}</p>
        <p className="mt-4 text-xs text-muted-foreground">{t("stories.by")} {story.author_name}</p>
      </div>
    </article>
  );
}
