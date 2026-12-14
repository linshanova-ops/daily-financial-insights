import type { ReactNode } from "react";
import { sourcesWithHref } from "@/lib/source-links";
import type { FactSource } from "@/lib/types";
import { readerLine } from "../../scripts/lib/reader-shorthand.mjs";
import { L } from "./L";

interface SourceButtonProps {
  sources?: FactSource[] | null;
  /** When true, mark single-source rows (credibility signal). */
  markSingle?: boolean;
}

/** Asia homepage is the mail hub, not an article. */
export function isSubscriptionMail(href: string): boolean {
  try {
    const u = new URL(href);
    return u.hostname === "www.bloomberg.com" && /^\/asia\/?$/.test(u.pathname);
  } catch {
    return false;
  }
}

/** Same string on both languages until a Chinese desk name is in it. */
export function SourceName({ text }: { text: string }): ReactNode {
  const zh = readerLine(text);
  const en = readerLine(text, "en");
  if (en === zh) return en;
  return <L en={en} zh={zh} />;
}

export function SourceLabel({ source }: { source: FactSource }): ReactNode {
  if (!isSubscriptionMail(source.href)) return <SourceName text={source.label} />;
  const zh = readerLine(source.label);
  const en = readerLine(source.label, "en");
  return (
    <L
      en={`${en} · subscription mail`}
      zh={`${zh} · 订阅邮件来源`}
    />
  );
}

/** Quiet trailing source names — label only; href on click. */
export function SourceButton({
  sources,
  markSingle = false,
}: SourceButtonProps) {
  const linked = sourcesWithHref(sources);
  if (!linked.length) return null;

  return (
    <span className="inline-flex flex-wrap items-baseline not-first:ml-1.5 gap-x-2.5 gap-y-0.5">
      {markSingle && linked.length === 1 ? (
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-ink/65">
          单源
        </span>
      ) : null}
      {linked.map((source) => {
        const label = readerLine(source.label);
        if (!label) return null;
        const className =
          "focus-ring max-w-full text-left text-xs font-medium leading-snug tracking-wide text-ink/65";
        if (isSubscriptionMail(source.href)) {
          return (
            <span key={`${source.label}-mail`} className={className}>
              <SourceLabel source={source} />
            </span>
          );
        }
        return (
          <a
            key={`${source.label}-${source.href}`}
            href={source.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`${className} underline decoration-line underline-offset-2 transition hover:text-forest hover:decoration-forest/50`}
          >
            <SourceName text={source.label} />
          </a>
        );
      })}
    </span>
  );
}
