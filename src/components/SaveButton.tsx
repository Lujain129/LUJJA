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
    const { error } = type === "landmark"
      ? await (saved ? supabase.from("favorites").delete().eq("user_id", user.id).eq("landmark_id", id) : supabase.from("favorites").insert({ user_id: user.id, landmark_id: id }))
      : await (saved ? supabase.from("saved_stories").delete().eq("user_id", user.id).eq("story_id", id) : supabase.from("saved_stories").insert({ user_id: user.id, story_id: id }));
    if (error) { toast.error(t("common.error")); return; }
    await queryClient.invalidateQueries({ queryKey: ["saved-items", user.id] });
    toast.success(saved ? t("action.save") : t("action.saved"));
  }
  return <Button variant={saved ? "accent" : "outline"} size="sm" onClick={toggle} aria-pressed={saved}>{saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}{saved ? t("action.saved") : t("action.save")}</Button>;
}
