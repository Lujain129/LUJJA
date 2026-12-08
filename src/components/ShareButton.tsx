import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/lib/language";
import { Button } from "./ui/button";

export function ShareButton({ title }: { title: string }) {
  const { t } = useLanguage();
  async function share() {
    const data = { title, url: window.location.href };
    if (navigator.share) { try { await navigator.share(data); return; } catch (error) { if ((error as Error).name === "AbortError") return; } }
    await navigator.clipboard.writeText(window.location.href);
    toast.success(t("action.copied"));
  }
  return <Button variant="outline" size="sm" onClick={share}><Share2 size={16} />{t("action.share")}</Button>;
}
