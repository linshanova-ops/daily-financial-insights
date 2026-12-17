---
name: writing-daily-financial-report
description: Use when assembling gathered news, macro analysis, signals, and suggestions into a final daily financial report or briefing document for a reader.
---

# Writing the Daily Financial Report

## Overview

Assemble the pipeline's outputs into one readable document. This stage is about editing and packaging — no new analysis. If writing reveals a gap, go back to the earlier stage, fix it there, then return.

**Core principle: write for a busy reader who may only read the first ten lines.** The executive summary must stand alone; everything after it is progressively deeper detail.

## When to Use

- Stage 6 (final) of the daily briefing pipeline
- Inputs required: news log, global assessment, China assessment, graded signals, prioritized suggestions

## Report Structure

Use [assets/report-template.md](assets/report-template.md) as the skeleton. Sections in order:

1. **Header** — date, coverage window, one-line market tone
2. **Executive summary** — 3–5 bullets: the day's most important facts + the single most important signal + the top suggestion. A reader who stops here should still be correctly oriented.
3. **Global situation** — from `analyzing-global-macro` output, tightened. On the website, `globalRegime` / `globalChanged` / `globalImplies` carry desk news and judgment; **do not repeat index, yield, oil settle, or crypto levels already in Market snapshot** (`marketDashboard`). 国际要闻 bullets stay, items that touch a market first; omit any fact already in a theme card; do not append a second AP/Treasury close block to What changed.
4. **China situation** — from `analyzing-china-macro` output, tightened. Same contract: `chinaStance` / `chinaChanged` / `chinaImplies` are policy and headlines, not a duplicate A/H close table.
5. **Themes** — website `themeCards` are **one card per independent market force** from **this briefing’s** 今日图表 + 市场一览 + 国际要闻/大中华 (plus FACT prints). Count follows the tape, not a 3–5 cap. Merge cards that share a mechanism; do not drop a large 市场一览 move to hit a quota. Rewrite titles/facts/mechanisms in the same pass as those sections — do not keep yesterday’s cards because `$TODAY.md` already existed. Homepage skim is `summary` / `signal` / `watch`, not a theme TOC. Chip `themeId` on calendar rows. The site sorts STRONG → MODERATE → WEAK; YAML can stay tape order. The site does **not** render `assetClasses` / `assetFramework` — skip filling six books. Mail **市场一览** fills `marketOverview`; the section title follows the page language (Markets at a glance / 市场一览). Site stacks Fact above So what, full width. A theme card's fact / 事实 does not name the source. The source link under the card already does. Do not repeat the source in the fact body, in either language. One number once — do not restate the same close from a second desk. Never a stacked label or a bare tape; chips only in `factSources`. So what (`mechanism`) is 1–3 sentences, no preamble: judgment (the logic, with the asset effect as a clause inside it or dropped when the `assets` chip says it; do not restate Fact, Summary, Markets at a glance, or Closes, and do not summarize the Fact article again; do not invent a spillover), and at most one named external view inside that logic as evidence (`House (d Month):`, adding something not in `fact`; not the previous issue's view unless the house published something new; at most 5 trading days old, 10 for a structural CICC note; a card may have none). No separate closing sentence that only names the market, and no sentence about what the briefing does not contain. No closing falsifier (“If …, this …” / “若…，这次…”). Do not end So what with the dated next print. **Plain language:** short sentences; the reader should see the article's pivotal point and why it moves the book — not portfolio slang ("narrative multiple", "discount-rate relief", "meeting premium", etc.). Fill `status` (continuing / escalated / retired / new vs the previous briefing). The date/time of the next print belongs in `eventCalendar` and the skim `watch` string — never in `mechanism`. Bitcoin: `gn` when `GLASSNODE_API_KEY` is set; otherwise the latest Glassnode Insights inbox body, window-dated. Never write the word CLAIM or a workflow id on the website; name the desk. Do not write `horizon`, `trigger`, or `invalidator`. No mechanical gold invalidation line. US October payrolls are 21:30 Beijing; do not write 待确认 once that clock is known.
6. **Signals** — for research pipeline / suggestions only. Website does **not** render `signals[]` (Themes carry the narrative). New briefings: `signals: []`.
7. **What to watch (suggestions)** — the prioritized watch-list with triggers/invalidators
8. **Sources & caveats** — website `keySources`: each unique href once, with `books[]` (which asset class it moves) and `influence` (what the source covers, not the numbers again). Inline `factSources`/`driverSources` are the claim’s primary only — do not repeat the whole list. `sources` = leftovers. Do not write `singleSource`. The page does not show a single-source risk block.

## Style Rules

- **Numbers, dates, names** — "PBOC cut the 7-day reverse repo rate 10bp to 1.4% on Tuesday", not "China eased policy recently"
- **Source every hard number** — attach outlet/agency on first use of a figure (e.g. BLS, Yicai, Fed). If you cannot name a source, do not publish the figure.
- **Always cite the accurate and latest source** — for each fact, use the newest in-window primary (or best secondary) that supports the number. Do not recycle yesterday’s href after changing the label date. If a label includes `Jul 21` (etc.), the URL path date must match when `/YYYY/MM/DD/` is present.
- **Beat/miss is vs estimate (consensus), not vs prior** — compare the print to the survey number only: **cooler / less than estimate = miss estimate**; **hotter / more than estimate = beat estimate**. Applies to CPI/PPI/PCE, GDP, payrolls, retail sales, jobless claims, unemployment, and other prints. Never swap “good news” for beat/miss (e.g. claims below estimate is still a **miss estimate**, even if markets read strong labor).
- **Confidence language is calibrated:** *is/did* for confirmed facts; *appears/suggests* for graded inference; *possible/worth watching* for weak signals. Never present a WEAK signal in *is* language.
- **Facts before interpretation** within each section — reader should be able to see where reporting ends and judgment begins
- **Length:** ~1,000–1,500 words total. Executive summary ≤ 120 words.
- **Complete sentences on the website.** `marketTone`, `summary`, `signal`, Theme `title`/`fact`/`mechanism`, and Global/China stance must read as prose a busy person can follow. Do not stitch source keywords into a headline (“Treasury ≥$4bn long-end buybacks are the US rates / equity / USD sleeve”, “hike-if-inflation”, “NBS 4.5/0.6/−6.7”). Name who did what, with the number, then what it means. The intro’s first sentence has a subject: English “US stocks fell…”, Chinese “美股下跌…”.
- **Insight, not number lists (both languages).** Each paragraph, bullet, or card — `summary`, `signal`, Theme `mechanism`, Global/China, chart analysis — states one idea: what changed and why it matters. Keep only the figures that carry that idea; full levels stay in Market snapshot. No sentence that only lists numbers. Say each point once; do not restate it in other words. 中文同样：每段只讲一件事，只留撑住它的数字，一个意思只说一次。
- **Plain wording (both languages).** Natural sentences a reader understands on first read. Rejected as stiff or unclear: 「跌幅就留在价格上」「用这笔钱的股票」「股市还在等」「都还在前面」「近到资金提前减仓」. Accepted: 「跌的是资金提前减仓，不是这两件事本身。」 Stay neutral: no 驱动 / “driven”, nothing readable as buy, sell, or positioning advice.
- **Voice.** Write the move (“stocks rose, crude prices fell”), not “the market bought/sold” unless those trades happened. A price change is not a flow, a position, or a motive; an inflow is not a purchase. Do not turn two events into a cause. Name yields or prices, and name the FX pair and direction. “Exposure” is a holding or a risk sensitivity, not an index level. In reader sentences, replace tape, book, print, bid, path, and story with the market, indicator, price, or event. No “later profit path”, “at the same clock”, “about-reads”, “copper book”, or “hike case is still in the two-year”. Name the market; do not widen it to global markets. No 自己在跌, 认购很满, 压力会凉下来, 这一头, 那笔, or 篮子. For the yuan, 站上/跌破 must not flip which currency strengthened. A headline names the development, not a bar’s shape. Mark a release, a forecast, or an approximate chart reading. A source’s new wording is not a market change. Date an old price. “X reported”, not “printed”. When the company changes, name it again, and keep its share move separate from another company's IPO, private placement, and founder share sales. A broken price level uses the same contract, or a named continuous series. “Above expectations” states the reading and the forecast. Write export growth as a pace, and separate talks from easing tensions. The intro is one or two sentences on the day's main line, with levels left in the summary or the Market snapshot. A chart title names the region, the indicator, and the finding. Delete a sentence whose only point is that the next session the other way ends the move.
- **Deal size vs proceeds, comparisons, sources, fixes** — follow `docs/CONTENT_ACCURACY.md` rules 12–16 on every issue: an IPO headline gives total deal size and what it includes, the body gives net proceeds to the company from the filing with its basis; every comparison names prior period, a year earlier, or the forecast; the source sits beside the number or chart (official release, exchange, filing, regulator first); Market snapshot rows the text quotes from another source carry a `printNote`; untimed calendar rows set `timing`; a post-publish fix corrects the content in place, keeps `publishedAt`, and adds no updated time and no correction note.
- **Quiet days:** say "little regime-relevant news today" in one line rather than inflating minor items. A short honest report beats a padded one.
- **Language:** match the user's request language (Chinese request → Chinese report, keeping key terms/tickers in original form)

## Pre-publish accuracy gate

Before finalizing website YAML, re-check:

1. Every index % change matches the named index's **close** (not another Asia index). Do not label an unfinished session as a daily close; mark it 盘中 / intraday with the quote time. Use the latest completed session the feed actually has. A holiday is the previous-session close plus the holiday. A print older than that latest session is stale, with the missing date. Do not show a stale price with no marker, and do not invent a backup price. Nikkei and Kospi show the prior completed close. Tokyo cash close is 15:30 (Seoul cash close is 15:30).
2. Every official print matches the primary release (BLS/NBS/PBOC/Fed).
3. Beat/miss labels match actual vs estimate (**less = miss estimate**, **more = beat estimate**).
4. PBOC OMO: ops size, maturity, **net** = ops − maturity, with correct 亿元→CNY bn conversion.
5. No conflicting levels for the same asset in one briefing (e.g. two different gold prices without labels).
6. **Calendar-year / coverage-window check on every hard quote.** Open the cited URL and confirm the article's publication year matches the briefing coverage window. Reject undated aggregator flashes that only say "7月15日" without year if the level conflicts with same-day tier-1/2 tape (example: BTC $116k flash vs Jul 2026 mid-$60k Cointelegraph/Fortune — treat as stale and discard).
7. **华尔街见闻 cites:** for Shanghai / Hang Seng / Fed speech numbers, prefer primary URLs. If citing wallstreetcn.com, the page must show the coverage year (or a same-day primary confirms the level). Reject month-day-only wraps and IDs near known-bad 2025 clusters (3751205 A/H wrap; 3751275 Williams) — do not put the rejection on the page.
8. **Crypto prints:** prefer dated Cointelegraph / CoinDesk / Yahoo Finance BTC-USD (or similar) over a single BlockBeats HTX flash. If BlockBeats is used for crypto color, triangulate the level against an independent dated source before publishing.
9. Every `href` on a sourced fact must support the number claimed; if the page is wrong-year or off-level, replace the source — do not keep a convenient link.
10. **Site-wide publish gate:** after writing YAML, from `web/` run **`npm run verify-briefing`** (sync-data, JSON-in-git check, then scan-links). It fetches **all** cited hrefs (every briefing field + `web/src`), checks publication year, and verifies claim numbers appear on the cited page(s). Failures block publish; fix the cite/claim or add bad IDs to `web/scripts/rejected-source-ids.json`. Chinese and English state the same facts (number, date, name, direction, story), each side written as that language is spoken, not a word-for-word translation (plain Chinese, plain English, no calques). Do not invent numbers, closes, or dates, or turn a figure into a different fact. A publication’s own name stays inside a sentence of the page language. Brent stays Yahoo BZ=F, labeled 布伦特期货（Yahoo）. Do not call it Platts.
11. **Live market dashboard on every update** — before verify/commit, from `web/` run `node scripts/fetch-market-closes.mjs --inject content/briefings/YYYY-MM-DD.md` so `marketDashboard.asOf` and row prints reflect the latest available closes/intraday (Asia same-day where open; US prior session until US cash close). Set `publishedAt` to current UTC at that same moment (not the first draft time). Do not write `singleSource`. **Do not copy inject levels into sourced summary/drivers** that cite `finance.yahoo.com/quote/` — quote HTML has no print; `scan-links` will fail.
12. **Commit markdown + JSON together** — never push briefing `.md` without regenerated `web/public/data/briefings/*.json` and `latest.json` from the same verify run.

## Mandatory Disclaimer

End every report with:

> This report is research and information synthesis, not investment advice. Verify figures against primary sources before acting on them.

## Common Mistakes

- **Calling a below-estimate print a "beat"** — cooler CPI/PCE or lower jobless claims than the survey are each a **miss estimate**, not a beat. Keep actual vs estimate side-by-side so the label is checkable.
- **Executive summary written first and never updated** — write it last, after the body is final.
- **Copy-pasting stage outputs verbatim** — the analysis stages produce working notes; the report needs them edited for a reader (dedupe items that appear in both global and China sections, cut internal jargon like "news-log item #4").
- **Losing traceability while editing** — tightening prose must not detach claims from their sources; keep at least outlet names on key facts.
- **Pushing markdown without JSON** — always run `npm run verify-briefing` immediately before commit; CI fails if `latest.json` drifted from markdown.
- **Leaving yesterday’s Themes** — after merging today’s 财经早茶, rewrite `themeCards` (and skim `signal`) from that tape. A Theme whose title or fact still names yesterday’s PNG or yesterday’s desk color is unpublished work.
- **Chart write-up from a neighbor bullet** — open the 今日图表 PNG first. Read the latest point on the opened PNG. An image read is 约 / about unless a data file confirms it. Title and analysis say what the chart means and the market impact behind it, not labels, lines, or annotations. Never use an adjacent news bullet as the chart write-up. An empty 今日图表 section is not a caption.
- If the 今日图表 body is empty, title and analysis come only from the opened PNG; do not reuse the neighboring section’s topic (30 Sep: consumer confidence on the USDA soy chart).
- **Both chart images.** Every Chart of the day ships an English image and a Chinese image. `imageSrc` is `bloomberg-$TODAY.png` (Chinese page); `imageSrcEn` is `bloomberg-$TODAY-en.png` (English page). Never point `imageSrcEn` at the Chinese PNG. Same series and facts; labels and title match the page language.
- **Keyword-stitch copy** — grabbing three tokens from a source and joining them with slashes or hyphens is not a sentence. If a reader cannot say the line aloud, rewrite it.
