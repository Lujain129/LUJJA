import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { contentQuery, usePublicContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";
import { seo } from "@/lib/seo";
import { PageIntro } from "@/components/SectionHeading";
import { StoryCard } from "@/components/Cards";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/stories")({ loader: ({ context }) => context.queryClient.ensureQueryData(contentQuery), head: () => ({ meta: seo("Stories & exploration | LUJJA", "Referenced historical stories and cultural exploration articles in Arabic and English.") }), component: Stories });
function Stories() { const { stories } = usePublicContent(); const { t } = useLanguage(); const [kind, setKind] = useState("all"); const filtered = stories.filter((story) => kind === "all" || story.category.kind === kind); return <main id="main-content"><PageIntro eyebrow={t("stories.kicker")} title={t("stories.title")} text={t("stories.text")} /><div className="shell pb-24"><div className="mb-12 flex flex-wrap gap-2 border-b border-border pb-5">{[["all", t("explore.all")], ["historical", t("stories.historical")], ["exploration", t("stories.exploration")]].map(([value, label]) => <Button key={value} variant={kind === value ? "default" : "ghost"} size="sm" onClick={() => setKind(value ?? "all")}>{label}</Button>)}</div><div className="grid gap-x-8 gap-y-16 md:grid-cols-2">{filtered.map((story) => <StoryCard key={story.id} story={story} />)}</div></div></main>; }
