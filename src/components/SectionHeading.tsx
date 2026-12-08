import type { ReactNode } from "react";

export function SectionHeading({ eyebrow, title, text, action }: { eyebrow?: string; title: string; text?: string; action?: ReactNode }) {
  return <div className="mb-10 flex flex-col gap-5 border-t border-border pt-5 sm:flex-row sm:items-end sm:justify-between">
    <div>{eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}<h2 className="editorial-title max-w-3xl text-4xl sm:text-5xl">{title}</h2>{text && <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">{text}</p>}</div>
    {action && <div className="shrink-0">{action}</div>}
  </div>;
}
export function PageIntro({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return <header className="shell section-space pb-10"><p className="eyebrow reveal-up">{eyebrow}</p><h1 className="editorial-title reveal-up mt-6 max-w-5xl text-5xl sm:text-7xl">{title}</h1><p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground">{text}</p></header>;
}
