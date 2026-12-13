import { QueryClient, QueryClientProvider, useSuspenseQuery } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext, useRouter, HeadContent, Scripts, type ErrorComponentProps } from "@tanstack/react-router";
import { Suspense, useEffect, type ReactNode } from "react";
import { Toaster } from "sonner";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AuthProvider } from "@/lib/auth";
import { LanguageProvider } from "@/lib/language";
import { contentQuery, PublicContentProvider } from "@/lib/content";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";

function NotFoundComponent() { return <div className="flex min-h-screen items-center justify-center bg-background px-4"><div className="text-center"><h1 className="font-display text-7xl">404</h1><p className="mt-5">Page not found · الصفحة غير موجودة</p><Link to="/" className="mt-6 block text-accent">LUJJA — Home / الرئيسية</Link></div></div>; }
function ErrorComponent({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  useEffect(() => { reportLovableError(error, { boundary: "tanstack_root_error_component" }); }, [error]);
  return <div className="flex min-h-screen items-center justify-center bg-background px-4"><div className="max-w-md text-center"><h1 className="font-display text-3xl">This page didn’t load</h1><p className="mt-3 text-muted-foreground">Please try again.</p><Button className="mt-6" onClick={() => { void router.invalidate(); reset(); }}>Try again</Button></div></div>;
}
export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: ({ context }) => context.queryClient.ensureQueryData(contentQuery),
  head: () => ({ meta: [{ charSet: "utf-8" }, { name: "viewport", content: "width=device-width, initial-scale=1" }, { title: "LUJJA | Beyond the Surface" }, { name: "description", content: "A bilingual cultural atlas." }], links: [{ rel: "stylesheet", href: appCss }, { rel: "icon", href: "/favicon.png", type: "image/png" }, { rel: "preconnect", href: "https://fonts.googleapis.com" }, { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" }, { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Newsreader:opsz,wght@6..72,400;6..72,500&family=Noto+Naskh+Arabic:wght@400;500;600&family=Noto+Sans+Arabic:wght@400;500;600;700&display=swap" }] }),
  shellComponent: RootShell, component: RootComponent, notFoundComponent: NotFoundComponent, errorComponent: ErrorComponent,
});
function RootShell({ children }: { children: ReactNode }) { return <html lang="en" suppressHydrationWarning><head><HeadContent /></head><body>{children}<Scripts /></body></html>; }
function RootComponent() { const { queryClient } = Route.useRouteContext(); return <QueryClientProvider client={queryClient}><AuthProvider><LanguageProvider><Suspense fallback={<div className="flex min-h-screen items-center justify-center font-display text-3xl">LUJJA</div>}><ContentShell /></Suspense><Toaster richColors /></LanguageProvider></AuthProvider></QueryClientProvider>; }
function ContentShell() { const initialData = Route.useLoaderData(); const { data } = useSuspenseQuery({ ...contentQuery, initialData }); return <PublicContentProvider content={data}><SiteHeader /><Outlet /><SiteFooter /></PublicContentProvider>; }
