"use client";
// CM (Civic Media) has its own header and footer (docs/civic-media/PLAN.md §6). Best in Class's menus, Studio and welcome
// never show inside /cm, so the two sister sites never look like one.
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export const onCm = (path: string | null) => !!path && (path === "/cm" || path.startsWith("/cm/"));
export default function NotOnCm({ children }: { children: ReactNode }) {
  return onCm(usePathname()) ? null : <>{children}</>;
}
