import type { Metadata } from "next";
import type { ReactNode } from "react";
import CmShell from "@/components/cm/Shell";
import { CmProvider } from "@/lib/cm";
import { CM } from "@/lib/cm-data";

export const metadata: Metadata = {
  title: { default: `${CM.name} · ${CM.short}`, template: `%s · ${CM.name}` },
  description: `${CM.long} An open platform where every post carries an honest label and every reader can say how they took it.`,
  openGraph: { siteName: CM.name, description: CM.long },
};

export default function CmLayout({ children }: { children: ReactNode }) {
  return <CmProvider><CmShell>{children}</CmShell></CmProvider>;
}
