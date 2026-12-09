import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export const buttonStyles = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-xs font-bold tracking-wide transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  { variants: { variant: {
    default: "bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground",
    outline: "border border-foreground/25 bg-transparent text-foreground hover:border-accent hover:bg-secondary",
    ghost: "bg-transparent text-foreground hover:bg-secondary",
    accent: "bg-accent text-accent-foreground hover:bg-primary hover:text-primary-foreground",
    hero: "border border-primary-foreground/45 bg-primary-foreground text-primary hover:bg-secondary",
    destructive: "bg-destructive text-destructive-foreground hover:opacity-90",
  }, size: { sm: "min-h-9 px-3 text-[11px]", default: "", lg: "min-h-13 px-7 text-sm" } },
  defaultVariants: { variant: "default", size: "default" } }
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonStyles>;
export function Button({ className, variant, size, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonStyles({ variant, size }), className)} {...props} />;
}

export function ButtonLink({ to, children, className, variant = "default", size = "default", ...props }: { to: string; children: ReactNode; className?: string | undefined } & VariantProps<typeof buttonStyles> & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return <Link to={to} className={cn(buttonStyles({ variant, size }), className)} {...props}>{children}</Link>;
}
