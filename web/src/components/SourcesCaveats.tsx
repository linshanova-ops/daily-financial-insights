import type { ReactNode } from "react";
import type { KeySource } from "@/lib/types";
import { enOf, type LangText } from "@/lib/lang-text";
import { linkifySources } from "@/lib/source-links";
import { readerLine, stripInternalShorthand } from "../../scripts/lib/reader-shorthand.mjs";
import Link from "next/link";
import { L } from "./L";
import { Prose } from "./Prose";
import { isSubscriptionMail, SourceLabel, SourceName } from "./SourceButton";

interface SourcesCaveatsProps {
  sources: LangText;
  keySources?: KeySource[];
}

const BOOK_LABELS: Record<string, [string, string]> = {
  "us-equities": ["US equities", "美股"],
  "asia-equities": ["Asia equities", "亚洲股市"],
  rates: ["Rates", "利率"],
  fx: ["FX", "外汇"],
  commodities: ["Commodities", "商品"],
  crypto: ["Crypto", "加密"],
};

function LinkedSourceText({ text, lang }: { text: string; lang?: "en" }) {
  const parts = linkifySources(stripInternalShorthand(text));
  const show = (s: string) => readerLine(s, lang);
  return (
    <>
      {parts.map((part, index) =>
        typeof part === "string" ? (
          <span key={`t-${index}`}>{show(part)}</span>
        ) : (
          <a
            key={`${part.label}-${index}`}
            href={part.href}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring font-semibold text-forest underline decoration-copper/40 underline-offset-4 transition hover:text-forest-bright"
          >
            {show(part.label)}
          </a>
        ),
      )}
    </>
  );
}

function BilingualSources({ text }: { text: LangText }) {
  if (typeof text === "string") return <LinkedSourceText text={text} />;
  return (
    <L
      en={<LinkedSourceText text={text.en} lang="en" />}
      zh={<LinkedSourceText text={text.zh} />}
    />
  );
}

function bookLabel(id: string): ReactNode {
  const pair = BOOK_LABELS[id];
  if (!pair) return id;
  return <L en={pair[0]} zh={pair[1]} />;
}

function isClassified(sources: KeySource[]) {
  return sources.some((s) => s.books?.length || s.influence);
}

export function SourcesCaveats({
  sources,
  keySources = [],
}: SourcesCaveatsProps) {
  const classified = isClassified(keySources);

  return (
    <section
      id="sources"
      className="scroll-mt-40 mx-auto w-full max-w-6xl px-5 py-14 sm:px-8"
    >
      <div className="flex items-center gap-3">
        <span className="h-6 w-1 rounded-full bg-ink/50" aria-hidden />
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink/60">
          <L en="Sources & caveats" zh="来源与限制" />
        </p>
      </div>
      <h2 className="display mt-3 text-3xl tracking-tight text-ink sm:text-4xl">
        <L en="Where the numbers came from" zh="数字从哪来" />
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft">
        <L
          en={
            classified
              ? "Each source once. Tags identify the markets discussed in each source. "
              : "Clickable sources for this edition. "
          }
          zh={
            classified
              ? "每个来源只列一次。标签标出该来源讨论的市场。"
              : "本期可点击的来源。"
          }
        />
        <L
          en={
            <>
              Pipeline / publish mechanics live on the{" "}
              <Link
                href="/pipeline/"
                className="focus-ring font-semibold text-forest underline decoration-copper/40 underline-offset-4"
              >
                Pipeline
              </Link>{" "}
              page.
            </>
          }
          zh={
            <>
              发布流程见
              <Link
                href="/pipeline/"
                className="focus-ring font-semibold text-forest underline decoration-copper/40 underline-offset-4"
              >
                流程
              </Link>
              页。
            </>
          }
        />
      </p>

      <details className="group mt-6">
        <summary className="focus-ring inline-flex min-h-11 cursor-pointer list-none items-center [&::-webkit-details-marker]:hidden text-sm font-semibold text-forest">
          <span aria-hidden className="mr-2 inline-block text-xs transition-transform group-open:rotate-90 motion-reduce:transition-none">▸</span>
          <L en="All sources" zh="全部来源" />
        </summary>
        {classified ? (
          <ul className="mt-8 space-y-5">
            {keySources.map((s) => (
              <li
                key={`${s.label}-${s.href}`}
                className="border-t border-line/70 pt-4"
              >
                {isSubscriptionMail(s.href) ? (
                  <span className="font-semibold text-ink">
                    <SourceLabel source={s} />
                  </span>
                ) : (
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring font-semibold text-forest underline decoration-copper/40 underline-offset-4 transition hover:text-forest-bright"
                  >
                    <SourceName text={s.label} />
                  </a>
                )}
                {s.books?.length ? (
                  <p className="mt-1 text-xs tracking-wide text-ink/65">
                    {s.books.map((id, index) => (
                      <span key={id}>
                        {index > 0 ? " · " : null}
                        {bookLabel(id)}
                      </span>
                    ))}
                  </p>
                ) : null}
                {s.influence ? (
                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">
                    <Prose text={s.influence} />
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : keySources.length ? (
          <ul className="mt-8 flex flex-wrap gap-2">
            {keySources.map((s) => (
              <li key={`${s.label}-${s.href}`}>
                {isSubscriptionMail(s.href) ? (
                  <span className="inline-flex max-w-full whitespace-normal rounded-sm border border-line bg-paper/80 px-2.5 py-1 text-xs font-medium text-ink-soft">
                    <SourceLabel source={s} />
                  </span>
                ) : (
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring inline-flex rounded-sm border border-line bg-paper/80 px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:border-forest/40 hover:text-forest"
                  >
                    <SourceName text={s.label} />
                  </a>
                )}
              </li>
            ))}
          </ul>
        ) : null}

        {enOf(sources).trim() ? (
          <p className="mt-8 text-sm leading-relaxed text-ink-soft">
            <span className="font-semibold text-ink">
              {classified ? (
                <L en="Also on What-changed: " zh="也见于「有何变化」：" />
              ) : (
                <L en="Also consulted: " zh="另参考：" />
              )}
            </span>
            <BilingualSources text={sources} />
          </p>
        ) : null}

      </details>

      <blockquote className="mt-8 border-l-2 border-forest pl-4 text-sm italic leading-relaxed text-ink-soft">
        <L
          en="This report is research and information synthesis, not investment advice. Verify figures against primary sources before acting on them."
          zh="本报告是研究与信息综合，不是投资建议。行动前请对照原始来源核对数字。"
        />
      </blockquote>
    </section>
  );
}
