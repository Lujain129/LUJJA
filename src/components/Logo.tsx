import { Link } from "@tanstack/react-router";
import logo from "@/assets/lujja-logo.jpeg.asset.json";
import { useLanguage } from "@/lib/language";

export function Logo({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage();
  return (
    <Link to="/" className="group inline-flex items-center gap-3" aria-label={t("nav.home")}>
      <img src={logo.url} alt="لُجّة | LUJJA" className={compact ? "h-11 w-11 rounded-full object-cover" : "h-14 w-14 rounded-full object-cover"} />
      {!compact && <span className="hidden border-s border-foreground/20 ps-3 sm:block">
        <span className="block text-sm font-semibold tracking-[0.32em]">LUJJA</span>
        <span className="mt-1 block text-[9px] uppercase tracking-[0.16em] text-muted-foreground">{t("brand.tagline")}</span>
      </span>}
    </Link>
  );
}
