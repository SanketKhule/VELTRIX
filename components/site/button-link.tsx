import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: "brand" | "glass" | "outline" | "ghost" | "secondary" | "link";
  size?: "default" | "sm" | "lg" | "xl" | "icon" | "icon-sm" | "xs";
  children: ReactNode;
  external?: boolean;
};

export function ButtonLink({
  variant = "brand",
  size = "default",
  className,
  children,
  external,
  ...props
}: ButtonLinkProps) {
  const classes = cn(buttonVariants({ variant, size }), className);
  if (external) {
    return (
      <a
        href={props.href as string}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
      >
        {children}
      </a>
    );
  }
  return (
    <Link className={classes} {...props}>
      {children}
    </Link>
  );
}
