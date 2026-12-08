import { createContext, useContext, type ReactNode } from "react";
import { queryOptions } from "@tanstack/react-query";
import { getPublicContent } from "./content.functions";
import type { PublicContent } from "./types";

export const contentQuery = queryOptions({ queryKey: ["public-content"], queryFn: () => getPublicContent(), staleTime: 60_000 });
const ContentContext = createContext<PublicContent | null>(null);
export function PublicContentProvider({ content, children }: { content: PublicContent; children: ReactNode }) {
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}
export function usePublicContent() {
  const content = useContext(ContentContext);
  if (!content) throw new Error("Public content is unavailable");
  return content;
}
export function normalizeSearch(value: string) {
  return value.normalize("NFD").replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").toLowerCase().trim();
}
export function matchesSearch(query: string, ...values: Array<string | null | undefined>) {
  const normalized = normalizeSearch(query);
  return !normalized || values.some((value) => normalizeSearch(value ?? "").includes(normalized));
}
