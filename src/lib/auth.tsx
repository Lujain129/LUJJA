import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import type { AppRole } from "./types";

interface AuthValue { user: User | null; loading: boolean; role: AppRole | null; refresh: () => Promise<void> }
const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();
  const router = useRouter();

  const sync = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    const nextUser = data.user ?? null;
    setUser(nextUser);
    if (nextUser) {
      const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", nextUser.id);
      setRole((roles?.[0]?.role as AppRole | undefined) ?? null);
    } else setRole(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    void sync();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      window.setTimeout(() => {
        void sync();
        if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
        void router.invalidate();
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient, router, sync]);

  const value = useMemo(() => ({ user, role, loading, refresh: sync }), [user, role, loading, sync]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}
