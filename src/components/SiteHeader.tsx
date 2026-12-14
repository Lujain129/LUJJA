import { Languages, Menu, Search, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useHydrated } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { usePublicContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";
import { Button } from "./ui/button";
import { Logo } from "./Logo";
import { SearchResults } from "./SearchResults";

export function SiteHeader() {
  const { locale, setLocale, t } = useLanguage();
  const content = usePublicContent();
  const { user: sessionUser } = useAuth();
  const hydrated = useHydrated();
  const user = hydrated ? sessionUser : null;
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const nav = [{ to: "/explore", key: "nav.explore" }, { to: "/destinations", key: "nav.destinations" }, { to: "/stories", key: "nav.stories" }, { to: "/tours", key: "nav.tours" }, { to: "/about", key: "nav.about" }] as const;
  useEffect(() => { document.body.style.overflow = searchOpen || menuOpen ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [searchOpen, menuOpen]);
  return <>
    <a href="#main-content" className="skip-link">{t("action.view")}</a>
    <header className="sticky top-0 z-40 border-b border-border/80 bg-card/95 backdrop-blur-md">
      <div className="shell-wide flex h-20 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">{nav.map((item) => <Link key={item.to} to={item.to} className="text-xs font-semibold transition-colors hover:text-accent" activeProps={{ className: "text-accent" }}>{t(item.key)}</Link>)}</nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <Button variant="ghost" size="sm" onClick={() => setSearchOpen(true)} aria-label={t("nav.search")}><Search size={18} /><span className="hidden xl:inline">{t("nav.search")}</span></Button>
          <Button variant="ghost" size="sm" onClick={() => setLocale(locale === "en" ? "ar" : "en")} aria-label="Language"><Languages size={17} /><span>{locale === "en" ? "العربية" : "English"}</span></Button>
          <Link to={user ? "/account" : "/auth"} className="hidden min-h-10 items-center gap-2 rounded-sm border border-foreground/20 px-3 text-xs font-bold sm:inline-flex"><UserRound size={16} />{t(user ? "nav.account" : "nav.signin")}</Link>
          <Button variant="ghost" size="sm" className="lg:hidden" onClick={() => setMenuOpen(true)} aria-label={t("nav.menu")}><Menu size={20} /></Button>
        </div>
      </div><div className="cultural-rule" />
    </header>
    {menuOpen && <div className="fixed inset-0 z-50 overflow-y-auto bg-background p-5"><div className="flex items-center justify-between"><Logo compact /><Button variant="ghost" onClick={() => setMenuOpen(false)} aria-label={t("nav.close")}><X /></Button></div><nav className="mt-14 flex flex-col">{nav.map((item, index) => <Link key={item.to} to={item.to} onClick={() => setMenuOpen(false)} className="border-t border-border py-5 font-display text-4xl"><span className="me-4 text-xs text-accent">0{index + 1}</span>{t(item.key)}</Link>)}<Link to={user ? "/account" : "/auth"} onClick={() => setMenuOpen(false)} className="border-t border-border py-5 font-display text-4xl">{t(user ? "nav.account" : "nav.signin")}</Link></nav></div>}
    {searchOpen && <div role="dialog" aria-modal="true" aria-label={t("search.title")} className="fixed inset-0 z-50 overflow-y-auto bg-background"><div className="shell py-6"><div className="flex items-center justify-between"><Logo compact /><Button variant="ghost" onClick={() => setSearchOpen(false)} aria-label={t("nav.close")}><X /></Button></div><div className="mx-auto mt-10 max-w-4xl"><label htmlFor="global-search" className="eyebrow">{t("search.title")}</label><input id="global-search" autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("search.placeholder")} className="mt-5 w-full border-0 border-b border-foreground/30 bg-transparent py-5 font-display text-3xl outline-none placeholder:text-muted-foreground/60 focus:border-accent sm:text-5xl" /><div className="mt-8"><SearchResults content={content} query={query} onNavigate={() => setSearchOpen(false)} /></div></div></div></div>}
  </>;
}
