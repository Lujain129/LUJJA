import { lazy, Suspense, useEffect, useState } from "react";
import { useLanguage } from "@/lib/language";
import type { Landmark } from "@/lib/types";
const WorldMap = lazy(() => import("./WorldMap.lazy"));

export function LazyWorldMap(props: { landmarks: Landmark[]; selectedId?: string | undefined; onSelect: (id: string) => void; compact?: boolean | undefined }) {
  const { t } = useLanguage();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="flex h-full min-h-80 items-center justify-center bg-secondary text-sm text-muted-foreground">{t("common.loading")}</div>;
  return <Suspense fallback={<div className="h-full min-h-80 animate-pulse bg-secondary" />}><WorldMap {...props} /></Suspense>;
}
