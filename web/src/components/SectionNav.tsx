"use client";

import { useEffect, useRef, useState } from "react";
import { L } from "./L";

interface SectionNavProps {
  hasMarketOverview?: boolean;
  hasMarketDashboard?: boolean;
  hasThemes?: boolean;
  hasCalendar?: boolean;
}

/** Sticky in-page nav: one scrolling row, underline on the section in view. */
export function SectionNav({
  hasMarketOverview = false,
  hasMarketDashboard = false,
  hasThemes = false,
  hasCalendar = false,
}: SectionNavProps) {
  const marketsHref = hasMarketDashboard
    ? "#market-dashboard"
    : hasMarketOverview
      ? "#market-overview"
      : null;
  const items = [
    { href: "#skim", en: "Summary", zh: "摘要" },
    ...(marketsHref ? [{ href: marketsHref, en: "Markets", zh: "市场" }] : []),
    ...(hasThemes ? [{ href: "#themes", en: "Themes", zh: "主题" }] : []),
    { href: "#global-situation", en: "Global", zh: "全球" },
    { href: "#china-situation", en: "China", zh: "中国" },
    ...(hasCalendar ? [{ href: "#calendar", en: "Calendar", zh: "日历" }] : []),
    { href: "#sources", en: "Sources", zh: "来源" },
  ];
  const hrefs = items.map((i) => i.href).join(" ");
  const [active, setActive] = useState(items[0].href);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = hrefs.split(" ");
    const onScroll = () => {
      // ponytail: linear scan of ≤7 sections per scroll; fine at this size.
      let current = list[0];
      for (const href of list) {
        const el = document.querySelector(href);
        if (el && el.getBoundingClientRect().top <= 180) current = href;
      }
      setActive(current);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [hrefs]);

  useEffect(() => {
    const row = rowRef.current;
    const link = row?.querySelector<HTMLElement>(`a[href="${active}"]`);
    if (row && link) row.scrollTo({ left: link.offsetLeft - 16 });
  }, [active]);

  return (
    <nav
      aria-label="Briefing sections"
      className="sticky top-0 z-20 border-b border-line/80 bg-mist/90 backdrop-blur-md"
    >
      <div
        ref={rowRef}
        className="section-nav relative mx-auto flex w-full max-w-6xl gap-x-1 overflow-x-auto px-3 [scrollbar-width:none] sm:px-8"
      >
        {items.map((item) => (
          <a
            key={item.href}
            href={item.href}
            aria-current={item.href === active ? "location" : undefined}
            className={`focus-ring inline-flex min-h-11 shrink-0 items-center whitespace-nowrap border-b-2 px-2.5 text-xs font-semibold tracking-wide transition-colors hover:text-forest ${
              item.href === active
                ? "border-forest text-forest"
                : "border-transparent text-ink-soft"
            }`}
          >
            <L en={item.en} zh={item.zh} />
          </a>
        ))}
      </div>
    </nav>
  );
}
