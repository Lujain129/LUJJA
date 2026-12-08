import { Bookmark, BookmarkCheck } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";
import { useSavedItems } from "@/lib/saved";
import { Button } from "./ui/button";

export function SaveButton({ type, id }: { type: "landmark" | "story"; id: string }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { data } = useSavedItems();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const saved = type === "landmark" ? data.landmarks.includes(id) : data.stories.includes(id);

  async function toggle() {
    if (!user) {
      toast.message(t("auth.verifiedOnly"));
      await navigate({ to: "/auth", search: { redirect: location.href } });
      return;
    }
    if (!user.email_confirmed_at) { toast.error(t("auth.checkEmailText")); return; }
    const table = type === "landmark" ? "favorites" : "saved_stories";
    const column = type === "landmark" ? "landmark_id" : "story_id";
    const query = saved
      ? supabase.from(table).delete().eq("user_id", user.id).eq(column, id)
      : supabase.from(table).insert({ user_id: user.id, [column]: id });
    const { error } = await query;
    if (error) { toast.error(error.message); return; }
    await queryClient.invalidateQueries({ queryKey: ["saved-items", user.id] });
    toast.success(saved ? t("action.save") : t("action.saved"));
  }
  return <Button variant={saved ? "accent" : "outline"} size="sm" onClick={toggle} aria-pressed={saved}>{saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}{saved ? t("action.saved") : t("action.save")}</Button>;
}
