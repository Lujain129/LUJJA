import { createFileRoute } from "@tanstack/react-router";
import { usePublicContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";
import { useSavedItems } from "@/lib/saved";
import { seo } from "@/lib/seo";
import { LandmarkCard, StoryCard } from "@/components/Cards";
import { SaveButton } from "@/components/SaveButton";
import { PageIntro, SectionHeading } from "@/components/SectionHeading";
export const Route=createFileRoute("/_authenticated/collection")({head:()=>({meta:seo("My Collection | LUJJA","Your private collection of saved landmarks and stories.")}),component:Collection});
function Collection(){const content=usePublicContent();const {t}=useLanguage();const {data,isLoading,error}=useSavedItems();const places=content.landmarks.filter(x=>data.landmarks.includes(x.id));const stories=content.stories.filter(x=>data.stories.includes(x.id));return <main id="main-content"><PageIntro eyebrow={t("nav.collection")} title={t("collection.title")} text={t("collection.text")}/><div className="shell pb-24">{isLoading?<p>{t("common.loading")}</p>:error?<p role="alert">{t("common.error")}</p>:!places.length&&!stories.length?<p className="border-t border-border py-16 text-muted-foreground">{t("collection.empty")}</p>:<><SectionHeading title={t("collection.landmarks")}/><div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{places.map(x=><div key={x.id}><LandmarkCard landmark={x}/><div className="mt-4"><SaveButton id={x.id} type="landmark"/></div></div>)}</div><div className="mt-16"><SectionHeading title={t("collection.stories")}/><div className="grid gap-8 md:grid-cols-2">{stories.map(x=><div key={x.id}><StoryCard story={x}/><div className="mt-4"><SaveButton id={x.id} type="story"/></div></div>)}</div></div></>}</div></main>;}
