import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";
import { PAGE_FRAME } from "@/lib/page-frame";

/**
 * Outer wrapper for every page: same width and side padding as the KPI page (see lib/page-frame.ts).
 * Pages add only their own vertical spacing and layout through className.
 * Use as="div" when the page puts its <main> further in (KPI page, Report).
 */
export function PageContainer({ as = "main", className, ...props }: { as?: "main" | "div" } & ComponentPropsWithoutRef<"main">) {
  const Tag = as;
  return <Tag className={cn(PAGE_FRAME, className)} {...props} />;
}
