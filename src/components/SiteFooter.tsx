import { Link } from "@tanstack/react-router";
import { useLanguage } from "@/lib/language";
import { Logo } from "./Logo";

export function SiteFooter() {
  const { locale, t } = useLanguage();
  const groups = [
    { title: t("footer.explore"), links: [{ to: "/explore", label: t("nav.explore") }, { to: "/destinations", label: t("nav.destinations") }, { to: "/tours", label: t("nav.tours") }] },
    { title: t("footer.discover"), links: [{ to: "/stories", label: t("nav.stories") }, { to: "/about", label: t("nav.about") }] },
  ] as const;
  return <footer className="bg-navy text-primary-foreground"><div className="cultural-rule"/><div className="shell py-14"><div className="grid gap-12 border-b border-primary-foreground/20 pb-12 md:grid-cols-[1.5fr_1fr_1fr]"><div><Logo /><p className="mt-6 max-w-sm font-display text-2xl leading-snug">{t("brand.tagline")}</p><p className="mt-3 max-w-sm text-sm leading-6 text-primary-foreground/80">{t("footer.line")}</p></div>{groups.map((group) => <div key={group.title}><h2 className="text-xs font-bold uppercase tracking-widest text-turquoise">{group.title}</h2><div className="mt-5 flex flex-col gap-3">{group.links.map((link) => <Link key={link.to} to={link.to} className="text-sm hover:text-secondary">{link.label}</Link>)}</div></div>)}</div><div className="flex flex-col gap-2 pt-6 text-[11px] text-primary-foreground/75 sm:flex-row sm:justify-between"><p>© {new Date().getFullYear()} LUJJA</p><p>{locale === "ar" ? "تظهر حقوق التصوير والمصادر مع كل مادة منشورة." : "Photography credits and sources appear with each published entry."}</p></div></div></footer>;
}
