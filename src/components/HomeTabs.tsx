import Link from "next/link";

export default function HomeTabs({ active }: { active: "editorial" | "library" }) {
  const tabs = [
    { k: "editorial", href: "/", label: "This Issue’s Editorial" },
    { k: "library", href: "/library", label: "The Living Library" },
  ] as const;
  return (
    <div className="border-b border-line">
      <div className="mx-auto flex max-w-[1240px] justify-center gap-5 px-4 sm:px-8">
        {tabs.map((t) => (
          <Link key={t.k} href={t.href} aria-current={active === t.k ? "page" : undefined}
            className={`border-b-2 px-1 pb-3.5 pt-4 font-serif text-[17px] sm:text-[19px] ${active === t.k ? "border-green text-green" : "border-transparent text-muted hover:text-ink"}`}>
            {t.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
