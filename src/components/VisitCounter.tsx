"use client";
// Counts visits and pages for the owner's Numbers dashboard: anonymous, no cookies (src/lib/counter.ts).
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { countPage, startVisit } from "@/lib/counter";

export default function VisitCounter() {
  const path = usePathname() || "/";
  useEffect(() => { startVisit(); }, []);
  useEffect(() => { if (!path.startsWith("/bench")) countPage(path.replace(/\/(work|class|events|clubs|members|guides|concepts)\/[^/]+/, "/$1/[id]")); }, [path]);
  return null;
}
