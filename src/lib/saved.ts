import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./auth";

export function useSavedItems() {
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ["saved-items", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const [landmarks, stories] = await Promise.all([
        supabase.from("favorites").select("landmark_id"),
        supabase.from("saved_stories").select("story_id"),
      ]);
      if (landmarks.error) throw landmarks.error;
      if (stories.error) throw stories.error;
      return { landmarks: (landmarks.data ?? []).map((item) => item.landmark_id), stories: (stories.data ?? []).map((item) => item.story_id) };
    },
  });
  return { ...query, data: query.data ?? { landmarks: [], stories: [] } };
}
