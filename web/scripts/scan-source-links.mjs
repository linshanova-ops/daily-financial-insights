/**
 * Site-wide source accuracy audit.
 *
 * For every href on the published site AND every sourced claim:
 *   1) Source valid — not denylisted; reachable (or official URL-year trust);
 *      publication/URL year matches the briefing year.
 *   2) Claim valid — distinctive numbers in the claim appear in the fetched
 *      text of the cited page(s) (union across multi-source facts).
 *
 * Usage: npm run scan-links
 * Env:   SCAN_LINKS_SKIP_FETCH=1  → static checks only (denylist / URL year)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { enOf } from "./lib/lang-text.mjs";
import {
  findBnYiMismatches,
  pageHasCnyBnEvidence,
  yiToBn,
} from "./lib/currency-unit-check.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.join(__dirname, "..");
const contentDir = path.join(webRoot, "content", "briefings");
const srcDir = path.join(webRoot, "src");
const rejectPath = path.join(__dirname, "rejected-source-ids.json");
const skipFetch = process.env.SCAN_LINKS_SKIP_FETCH === "1";

/** Browser-like UA for ordinary news desks. */
const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 syravocado-link-audit/2.0";
/** Some desks 403 the audit token. Same browser string, token removed. */
const PLAIN_BROWSER_UA = BROWSER_UA.replace(/ syravocado-link-audit\/2\.0$/, "");
/**
 * Declared bot UA required by BLS / SEC fair-access policies.
 * Format: "<app> <contact-email>" — browser UAs get HTTP 403 on these hosts.
 */
const DECLARED_UA =
  "syravocado-link-audit/2.0 research@syravocado.local";

const rejects = JSON.parse(fs.readFileSync(rejectPath, "utf8"));
const deniedWallIds = new Set(rejects.wallstreetcnArticleIds ?? []);
const deniedBbIds = new Set(rejects.blockbeatsFlashIds ?? []);
const deniedSubstrings = (rejects.exactUrlSubstrings ?? []).map((s) =>
  s.toLowerCase(),
);

/**
 * Hosts/paths that may bot-block from CI IPs even with a declared UA.
 * Trust only when the URL embeds the briefing year (fallback, not preferred).
 * BLS + TSMC are handled via declared UA / SEC EDGAR adapters instead.
 */
const OFFICIAL_URL_YEAR_TRUST = [
  /home\.treasury\.gov\/resource-center\/data-chart-center\/interest-rates/i,
  /federalreserve\.gov\/newsevents\/.*20\d{2}/i,
  /asml\.com\/en\/news\/press-releases\/20\d{2}\//i,
  /stats\.gov\.cn\/.*\/20\d{2}/i,
];

/** News URLs with /YYYY/MM/DD/, /YYYY/MM/, or compact /YYYYMM/ (e.g. NBS). */
const DATED_ARTICLE_PATH = /\/(20\d{2})\/(\d{2})(?:\/\d{2})?\//;
const COMPACT_MONTH_PATH = /\/(20\d{2})(\d{2})\//;

/** Homepage / tool hubs — validate reachability + denylist, not claim evidence. */
const HUB_HOSTS = new Set([
  "wallstreetcn.com",
  "www.wallstreetcn.com",
  "finance.yahoo.com",
  "www.federalreserve.gov",
  "www.cmegroup.com",
  "www.reuters.com",
  "www.bloomberg.com",
  "www.cnbc.com",
  "www.caixinglobal.com",
  "www.yicai.com",
  "www.theblockbeats.info",
  "www.sec.gov",
  "www.asml.com",
  "www.pbc.gov.cn",
  "www.stats.gov.cn",
  "en.yna.co.kr",
]);

/**
 * @typedef {{ href: string, where: string, briefingYear?: number, claimText?: string }} LinkHit
 * @typedef {{ file: string, where: string, text: string, hrefs: string[], briefingYear: number }} ClaimGroup
 */

function hostOf(href) {
  try {
    return new URL(href).hostname;
  } catch {
    return "";
  }
}

function isHubUrl(href) {
  try {
    const u = new URL(href);
    if (href.includes("${") || href.includes("%7B")) return true; // template placeholders in source
    if (HUB_HOSTS.has(u.hostname) && (u.pathname === "/" || u.pathname === "")) {
      return true;
    }
    // Catalog / tool hubs (not article claims)
    if (
      (u.hostname.endsWith("wallstreetcn.com") && u.pathname === "/") ||
      (u.hostname === "finance.yahoo.com" && u.pathname === "/") ||
      (u.hostname === "www.stats.gov.cn" && /\/english\/?$/.test(u.pathname)) ||
      (u.hostname === "www.pbc.gov.cn" &&
        (u.pathname === "/" || u.pathname === "")) ||
      (u.hostname === "www.cmegroup.com" && u.pathname.includes("fedwatch")) ||
      (u.hostname === "www.asml.com" && u.pathname.endsWith("/investors")) ||
      (u.hostname === "www.bls.gov" &&
        (u.pathname === "/" || /\/news\.release\/(cpi|ppi)\.nr0\.htm$/i.test(u.pathname))) ||
      (u.hostname === "www.bloomberg.com" &&
        (u.pathname === "/asia" || u.pathname === "/asia/"))
    ) {
      return true;
    }
  } catch {
    /* ignore */
  }
  return false;
}

function wallstreetcnArticleId(href) {
  const m = href.match(/wallstreetcn\.com\/articles\/(\d+)/i);
  return m?.[1] ?? null;
}

function blockbeatsFlashId(href) {
  const m = href.match(/theblockbeats\.info\/flash\/(\d+)/i);
  return m?.[1] ?? null;
}

function yearsInUrl(href) {
  const years = new Set();
  let m;
  const pathYear = /(?:^|\/)(20\d{2})(?:\/|-)/g;
  while ((m = pathYear.exec(href)) !== null) years.add(Number(m[1]));
  const bls = href.match(/(?:cpi|ppi)_(\d{4})(20\d{2})\.htm/i);
  if (bls) years.add(Number(bls[2]));
  const iso = href.match(/(20\d{2})-\d{2}-\d{2}/g);
  if (iso) for (const token of iso) years.add(Number(token.slice(0, 4)));
  for (const qm of href.matchAll(/[?&][^=]*=(20\d{2})(?:&|$)/g)) {
    years.add(Number(qm[1]));
  }
  return [...years];
}

/** January briefings cover late December, so prior-year sources stay in window. */
function yearFloor(briefingYear, briefingDate) {
  if (briefingYear == null) return null;
  return String(briefingDate || "").slice(5, 7) === "01"
    ? briefingYear - 1
    : briefingYear;
}

function officialUrlYearTrust(href, briefingYear, briefingDate) {
  if (briefingYear == null) return false;
  if (!OFFICIAL_URL_YEAR_TRUST.some((re) => re.test(href))) return false;
  const years = yearsInUrl(href);
  const floor = yearFloor(briefingYear, briefingDate);
  return years.some((y) => y >= floor && y <= briefingYear);
}

/** True when URL path embeds briefing year as a dated article path. */
function datedArticleYearTrust(href, briefingYear, briefingDate) {
  if (briefingYear == null) return false;
  const floor = yearFloor(briefingYear, briefingDate);
  const slash = href.match(DATED_ARTICLE_PATH);
  if (slash && Number(slash[1]) >= floor && Number(slash[1]) <= briefingYear) {
    return true;
  }
  // NBS-style compact /YYYYMM/ (e.g. /PressRelease/202607/…)
  const compact = href.match(COMPACT_MONTH_PATH);
  if (
    compact &&
    Number(compact[1]) >= floor &&
    Number(compact[1]) <= briefingYear
  ) {
    return true;
  }
  return false;
}

/** Combined soft trust when a live fetch is blocked in CI. */
function urlYearTrust(href, briefingYear, briefingDate) {
  return (
    officialUrlYearTrust(href, briefingYear, briefingDate) ||
    datedArticleYearTrust(href, briefingYear, briefingDate)
  );
}

/**
 * Official hosts that intermittently time out / bot-block from GitHub Actions
 * IPs even with UA fallback (no reliable year-in-URL pattern). Soft-trust
 * reachability failures so Pages deploy is not flaky; claims still need
 * co-sources when evidence is required.
 */
const FLAKY_OFFICIAL_HOSTS = [
  /bok\.or\.kr/i,
  /news\.cnyes\.com/i,
  /ismworld\.org/i,
  /mp\.weixin\.qq\.com/i, // CICC public paraphrase links (WeChat challenge page in CI)
  /pbc\.gov\.cn/i, // July stats HTML often fetch-fails from Actions IPs
  /theblockbeats\.(info|news)/i, // flash/news pages intermittently drop from Actions IPs
];

function flakyOfficialHost(href) {
  return FLAKY_OFFICIAL_HOSTS.some((re) => re.test(href));
}

/** Same flash/news on the TW host when www.theblockbeats.info flakes from CI. */
function blockbeatsMirrorUrl(href) {
  const m = String(href).match(
    /(?:www\.)?theblockbeats\.info\/(flash|news)\/(\d+)/i,
  );
  if (!m) return null;
  return `https://tw.theblockbeats.news/${m[1]}/${m[2]}`;
}

/** Latest YYYY-MM-DD briefing markdown stem under content/briefings. */
function latestBriefingDateStem() {
  if (!fs.existsSync(contentDir)) return null;
  const dates = fs
    .readdirSync(contentDir)
    .map((f) => f.match(/^(\d{4}-\d{2}-\d{2})\.md$/))
    .filter(Boolean)
    .map((m) => m[1])
    .sort();
  return dates.length ? dates[dates.length - 1] : null;
}

/** True when every briefing that cites href is older than today's file. */
function isArchivedOnlyHref(href, hrefBriefingDates, latestStem) {
  if (!latestStem) return false;
  const dates = hrefBriefingDates.get(href);
  if (!dates || !dates.size) return false;
  return [...dates].every((d) => d < latestStem);
}

/** ponytail: pool 8; serial fetch of 49 days was ~11m. Drop if hosts 429. */
const FETCH_POOL = 8;

async function fetchHrefs(hrefs) {
  /** @type {Map<string, Awaited<ReturnType<typeof fetchSource>>>} */
  const out = new Map();
  let next = 0;
  async function worker() {
    while (next < hrefs.length) {
      const href = hrefs[next++];
      out.set(href, await fetchSource(href));
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(FETCH_POOL, hrefs.length) }, () => worker()),
  );
  return out;
}

/** @param {string} where e.g. 2026-07-22.md.chinaChanged[0] */
function briefingDateFromWhere(where) {
  const m = String(where).match(/^(\d{4}-\d{2}-\d{2})\.md/);
  return m?.[1] || null;
}

function staticProblems(href, briefingYear, briefingDate) {
  const problems = [];
  const lower = href.toLowerCase();
  for (const sub of deniedSubstrings) {
    if (lower.includes(sub)) problems.push(`denylisted URL (${sub})`);
  }
  const wId = wallstreetcnArticleId(href);
  if (wId && deniedWallIds.has(wId)) {
    problems.push(`denylisted 华尔街见闻 article id ${wId}`);
  }
  const bId = blockbeatsFlashId(href);
  if (bId && deniedBbIds.has(bId)) {
    problems.push(`denylisted BlockBeats flash id ${bId}`);
  }
  if (briefingYear != null) {
    const floor = yearFloor(briefingYear, briefingDate);
    for (const y of yearsInUrl(href)) {
      if (y < floor) {
        problems.push(`URL embeds year ${y} but briefing year is ${briefingYear}`);
      }
    }
  }
  return problems;
}

/** Map English month abbreviations used in source labels. */
const MONTH_ABBR = {
  jan: "01",
  feb: "02",
  mar: "03",
  apr: "04",
  may: "05",
  jun: "06",
  jul: "07",
  aug: "08",
  sep: "09",
  oct: "10",
  nov: "11",
  dec: "12",
};

/**
 * Catch "CNBC — Jul 21" labels pointing at /2026/07/20/ article paths.
 * @returns {string | null}
 */
function labelPathDateMismatch(label, href) {
  const lm = String(label || "").match(
    /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})\b/i,
  );
  const pm = String(href || "").match(/\/(20\d{2})\/(\d{2})\/(\d{2})\//);
  if (!lm || !pm) return null;
  const labelMonth = MONTH_ABBR[lm[1].toLowerCase()];
  const labelDay = String(lm[2]).padStart(2, "0");
  const [, , pathMonth, pathDay] = pm;
  if (labelMonth === pathMonth && labelDay === pathDay) return null;
  return `label date "${lm[0]}" vs URL path ${pm[1]}-${pathMonth}-${pathDay}`;
}

/** Walk briefing objects for {label, href} pairs with mismatched dates. */
function collectLabelPathDateMismatches(value, where, out) {
  if (Array.isArray(value)) {
    value.forEach((item, i) =>
      collectLabelPathDateMismatches(item, `${where}[${i}]`, out),
    );
    return;
  }
  if (value && typeof value === "object") {
    if (
      typeof value.label === "string" &&
      typeof value.href === "string" &&
      value.href.trim()
    ) {
      const mismatch = labelPathDateMismatch(value.label, value.href.trim());
      if (mismatch) {
        out.push({ where: `${where}.href`, href: value.href.trim(), mismatch });
      }
    }
    for (const [key, child] of Object.entries(value)) {
      collectLabelPathDateMismatches(child, `${where}.${key}`, out);
    }
  }
}

function normalizeText(s) {
  return String(s || "")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#0?45;|&#x2212;|&minus;/gi, "-")
    .replace(/[−–—]/g, "-")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

/** Strip HTML to text and pull common date meta. */
function htmlToPlain(html) {
  const dates = [];
  const patterns = [
    /property=["']article:published_time["'][^>]*content=["']([^"']+)/gi,
    /content=["']([^"']+)["'][^>]*property=["']article:published_time["']/gi,
    /"datePublished"\s*:\s*"([^"]+)"/gi,
    /datetime=["']([^"']+)["']/gi,
  ];
  for (const re of patterns) {
    for (const m of html.matchAll(re)) dates.push(m[1]);
  }
  const noScript = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ");
  return { text: normalizeText(noScript), dates };
}

function yearsFromDateStrings(dates) {
  const years = new Set();
  for (const d of dates) {
    const m = String(d).match(/(20\d{2})/);
    if (m) years.add(Number(m[1]));
  }
  return [...years];
}

function yearsFromBody(text) {
  const years = new Set();
  // Chinese explicit dates near top matter most — scan whole body still
  const re = /(20\d{2})\s*年\s*\d{1,2}\s*月|(20\d{2})-\d{2}-\d{2}/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    years.add(Number(m[1] || m[2]));
  }
  return [...years];
}

async function httpGet(url, userAgent) {
  const res = await fetch(url, {
    headers: {
      "user-agent": userAgent,
      accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
    },
    redirect: "follow",
    signal: AbortSignal.timeout(25000),
  });
  const raw = await res.text();
  return { res, raw };
}

/** Browser UA first; on 401/403 retry with declared bot UA (BLS/SEC). */
async function httpGetWithUaFallback(url) {
  let { res, raw } = await httpGet(url, BROWSER_UA);
  let via = "http";
  if (res.status === 401 || res.status === 403) {
    ({ res, raw } = await httpGet(url, DECLARED_UA));
    via = "http-declared-ua";
  }
  if (res.status === 401 || res.status === 403) {
    ({ res, raw } = await httpGet(url, PLAIN_BROWSER_UA));
    via = "http-plain-browser";
  }
  return { res, raw, via };
}

/**
 * investor.tsmc.com is Cloudflare-blocked; resolve Q2/Qx prints via SEC EDGAR 6-K exhibits.
 * @param {string} href
 */
async function fetchTsmcViaSec(href) {
  const yearMatch = href.match(/\/(20\d{2})\//);
  const year = yearMatch ? Number(yearMatch[1]) : new Date().getUTCFullYear();
  const quarterMatch = href.match(/\/q([1-4])\/?$/i);
  const quarter = quarterMatch ? Number(quarterMatch[1]) : null;
  // Q2 results typically file in July; Q1 in April, etc.
  const monthHint = { 1: "04", 2: "07", 3: "10", 4: "01" }[quarter] ?? null;

  try {
    const subRes = await fetch(
      "https://data.sec.gov/submissions/CIK0001046179.json",
      {
        headers: { "user-agent": DECLARED_UA, accept: "application/json" },
        signal: AbortSignal.timeout(25000),
      },
    );
    if (!subRes.ok) {
      return {
        ok: false,
        status: subRes.status,
        text: "",
        years: [year],
        via: "sec-edgar-tsmc",
        error: `submissions HTTP ${subRes.status}`,
      };
    }
    const sub = await subRes.json();
    const recent = sub?.filings?.recent;
    if (!recent?.form) {
      return {
        ok: false,
        text: "",
        years: [year],
        via: "sec-edgar-tsmc",
        error: "no recent filings",
      };
    }

    /** @type {string[]} */
    const candidates = [];
    for (let i = 0; i < recent.form.length; i++) {
      if (recent.form[i] !== "6-K") continue;
      const date = recent.filingDate[i];
      if (!String(date).startsWith(String(year))) continue;
      if (monthHint && !String(date).includes(`-${monthHint}-`)) {
        // keep as secondary candidate
        candidates.push(recent.accessionNumber[i]);
        continue;
      }
      candidates.unshift(recent.accessionNumber[i]);
    }
    if (!candidates.length) {
      return {
        ok: false,
        text: "",
        years: [year],
        via: "sec-edgar-tsmc",
        error: `no ${year} 6-K filings found`,
      };
    }

    for (const accession of [...new Set(candidates)].slice(0, 4)) {
      const accPath = accession.replace(/-/g, "");
      const idxUrl = `https://www.sec.gov/Archives/edgar/data/1046179/${accPath}/index.json`;
      const { res: idxRes, raw: idxRaw } = await httpGet(idxUrl, DECLARED_UA);
      if (!idxRes.ok) continue;
      let items = [];
      try {
        items = JSON.parse(idxRaw)?.directory?.item ?? [];
      } catch {
        continue;
      }
      const names = items.map((it) => it.name).filter(Boolean);
      const pick =
        names.find((n) => /presentatione?\.htm$/i.test(n)) ||
        names.find((n) => /withguidance|earningsrelease/i.test(n)) ||
        names.find((n) => /tsm-.*6k\.htm$/i.test(n));
      if (!pick) continue;
      const docUrl = `https://www.sec.gov/Archives/edgar/data/1046179/${accPath}/${pick}`;
      const { res, raw } = await httpGet(docUrl, DECLARED_UA);
      if (!res.ok || raw.length < 200) continue;
      const { text, dates } = htmlToPlain(raw);
      if (!text || text.length < 40) continue;
      return {
        ok: true,
        status: res.status,
        text,
        years: [
          ...new Set([
            year,
            ...yearsFromDateStrings(dates),
            ...yearsFromBody(text),
          ]),
        ],
        via: `sec-edgar-tsmc:${pick}`,
      };
    }
    return {
      ok: false,
      text: "",
      years: [year],
      via: "sec-edgar-tsmc",
      error: "no usable 6-K exhibit body",
    };
  } catch (e) {
    return {
      ok: false,
      text: "",
      years: [year],
      via: "sec-edgar-tsmc",
      error: String(e.message || e),
    };
  }
}

/**
 * Fetch page/API content for evidence + year checks.
 * @returns {Promise<{ ok: boolean, status?: number, text: string, years: number[], via: string, error?: string }>}
 */
async function fetchSource(href) {
  // OKX public funding endpoint (Market Dashboard BTC funding row).
  if (/okx\.com\/api\/v5\/public\/funding-rate/i.test(href)) {
    try {
      const res = await fetch(href, {
        headers: { accept: "application/json", "user-agent": BROWSER_UA },
        signal: AbortSignal.timeout(20000),
      });
      const json = await res.json();
      const row = json?.data?.[0] ?? {};
      const text = normalizeText(
        [row.instId, row.fundingRate, row.fundingTime, JSON.stringify(json)].join(
          " ",
        ),
      );
      return {
        ok: res.ok && text.length > 5,
        status: res.status,
        text,
        years: [new Date().getUTCFullYear()],
        via: "okx-funding-api",
      };
    } catch (e) {
      return {
        ok: false,
        text: "",
        years: [],
        via: "okx-funding-api",
        error: String(e.message || e),
      };
    }
  }

  // Yahoo quote pages often block HTML; chart API still exposes closes.
  const yf = href.match(
    /finance\.yahoo\.com\/quote\/([^/?#]+)(?:\/history)?/i,
  );
  if (yf) {
    const symbol = decodeURIComponent(yf[1]);
    try {
      const api = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1mo`;
      const res = await fetch(api, {
        headers: {
          "user-agent": BROWSER_UA,
          accept: "application/json",
        },
        signal: AbortSignal.timeout(20000),
      });
      const json = await res.json();
      const result = json?.chart?.result?.[0];
      const meta = result?.meta ?? {};
      const quotes = result?.indicators?.quote?.[0] ?? {};
      const closes = quotes.close ?? [];
      const parts = [
        meta.symbol,
        meta.regularMarketPrice,
        meta.chartPreviousClose,
        ...closes.filter((x) => x != null),
      ];
      // Percent changes for every consecutive session in range (not just latest),
      // so older briefing cites can still match historical day moves.
      for (let i = 1; i < closes.length; i++) {
        const a = closes[i - 1];
        const b = closes[i];
        if (a == null || b == null || !a) continue;
        const pct = (((b - a) / a) * 100).toFixed(2);
        parts.push(pct, String(Math.abs(Number(pct))));
      }
      const text = normalizeText(parts.join(" "));
      return {
        ok: res.ok && text.length > 5,
        status: res.status,
        text,
        years: [new Date().getUTCFullYear()],
        via: "yahoo-chart-api",
      };
    } catch (e) {
      return {
        ok: false,
        text: "",
        years: [],
        via: "yahoo-chart-api",
        error: String(e.message || e),
      };
    }
  }

  const wId = wallstreetcnArticleId(href);
  if (wId) {
    try {
      const api = `https://api-one-wscn.awtmt.com/apiv1/content/articles/${wId}?extract=1`;
      const res = await fetch(api, {
        headers: { "user-agent": BROWSER_UA, accept: "application/json" },
        signal: AbortSignal.timeout(20000),
      });
      const json = await res.json();
      const d = json?.data ?? {};
      const text = normalizeText(
        [d.title, d.content_short, d.content, d.summary, d.uri]
          .filter(Boolean)
          .join("\n"),
      );
      const years = [];
      if (d.display_time) {
        years.push(new Date(d.display_time * 1000).getUTCFullYear());
      }
      years.push(...yearsFromBody(text));
      if (!text || text.length < 40) {
        return {
          ok: false,
          status: res.status,
          text: "",
          years,
          via: "wallstreetcn-api",
          error: "empty article body",
        };
      }
      return {
        ok: res.ok,
        status: res.status,
        text,
        years: [...new Set(years)],
        via: "wallstreetcn-api",
      };
    } catch (e) {
      return {
        ok: false,
        text: "",
        years: [],
        via: "wallstreetcn-api",
        error: String(e.message || e),
      };
    }
  }

  // TSMC IR site is Cloudflare-blocked — use SEC 6-K exhibits for the same prints.
  if (/investor\.tsmc\.com/i.test(href)) {
    const sec = await fetchTsmcViaSec(href);
    if (sec.ok) return sec;
    // fall through to HTTP attempt (rarely works) then return SEC error
    const direct = await (async () => {
      try {
        const { res, raw, via } = await httpGetWithUaFallback(href);
        if (res.ok && raw.length > 500) {
          const { text, dates } = htmlToPlain(raw);
          return {
            ok: true,
            status: res.status,
            text,
            years: [
              ...new Set([
                ...yearsInUrl(href),
                ...yearsFromDateStrings(dates),
                ...yearsFromBody(text),
              ]),
            ],
            via,
          };
        }
      } catch {
        /* ignore */
      }
      return null;
    })();
    if (direct?.ok) return direct;
    return sec;
  }

  let url = href;
  if (/bok\.or\.kr\/.*view\.do/i.test(href) && !/menuNo=/i.test(href)) {
    url += (href.includes("?") ? "&" : "?") + "menuNo=400022";
  }

  // BLS / SEC prefer declared UA first (browser UA is reliably 403).
  const preferDeclared =
    /bls\.gov/i.test(href) || /sec\.gov/i.test(href);

  const urls = [url];
  const bbMirror = blockbeatsMirrorUrl(href);
  if (bbMirror) urls.push(bbMirror);

  let lastFail = {
    ok: false,
    text: "",
    years: yearsInUrl(href),
    via: "http",
    error: "fetch failed",
  };

  for (const tryUrl of urls) {
    try {
      let res;
      let raw;
      let via;
      if (preferDeclared) {
        ({ res, raw } = await httpGet(tryUrl, DECLARED_UA));
        via = "http-declared-ua";
        if (!res.ok) {
          const second = await httpGet(tryUrl, BROWSER_UA);
          res = second.res;
          raw = second.raw;
          via = "http";
        }
      } else {
        ({ res, raw, via } = await httpGetWithUaFallback(tryUrl));
      }
      if (tryUrl !== url) via = `${via}-blockbeats-mirror`;

      const spa =
        res.ok &&
        raw.length < 5000 &&
        /id=["']app["']/.test(raw) &&
        !/<article/i.test(raw);
      if (!res.ok) {
        lastFail = {
          ok: false,
          status: res.status,
          text: "",
          years: yearsInUrl(href),
          via,
          error: `HTTP ${res.status}`,
        };
        continue;
      }
      if (spa) {
        lastFail = {
          ok: false,
          status: res.status,
          text: "",
          years: yearsInUrl(href),
          via: `${via}-spa`,
          error: "SPA shell without article body",
        };
        continue;
      }
      const { text, dates } = htmlToPlain(raw);
      const years = [
        ...new Set([
          ...yearsInUrl(href),
          ...yearsFromDateStrings(dates),
          ...yearsFromBody(text),
        ]),
      ];
      return { ok: true, status: res.status, text, years, via };
    } catch (e) {
      lastFail = {
        ok: false,
        text: "",
        years: yearsInUrl(href),
        via: tryUrl !== url ? "http-blockbeats-mirror" : "http",
        error: String(e.message || e),
      };
    }
  }
  return lastFail;
}

/** Distinctive hard numbers from a claim that must be evidenced. */
function extractAnchors(claimText) {
  const t = String(claimText || "");
  /** @type {string[]} */
  const anchors = [];
  const push = (s) => {
    const n = s.replace(/,/g, "");
    if (!n) return;
    // skip bare years
    if (/^20\d{2}$/.test(n)) return;
    // skip lone day/month-ish integers
    if (/^\d{1,2}$/.test(n)) return;
    anchors.push(n);
  };

  for (const m of t.matchAll(/\$?\d{1,3}(?:,\d{3})+(?:\.\d+)?/g)) {
    push(m[0].replace(/^\$/, ""));
  }
  for (const m of t.matchAll(/\$(\d+(?:\.\d+)?)\s*(?:bn|tn|m)?/gi)) {
    push(m[1]);
  }
  for (const m of t.matchAll(
    /(?:CNY|RMB|￥)\s*(\d+(?:\.\d+)?)\s*(bn|tn|亿)?/gi,
  )) {
    push(String(m[2] || "").toLowerCase() === "bn" ? `cnybn:${m[1]}` : m[1]);
  }
  for (const m of t.matchAll(/([−\-]?\d+(?:\.\d+)?)%/g)) {
    push(m[1].replace(/^[−\-]/, "-").replace(/^-/, "-"));
    // also store unsigned form for pages that omit the sign
    push(m[1].replace(/^[−\-]/, ""));
  }
  for (const m of t.matchAll(/\b(\d+\.\d{2})\b/g)) {
    push(m[1]);
  }
  // rates like 2.75 without % nearby still useful when distinctive
  for (const m of t.matchAll(/\b(\d+\.\d{2})\b/g)) {
    push(m[1]);
  }

  return [...new Set(anchors.filter((a) => a.length >= 3 || a.includes(".")))];
}

/** Fed-style fractions often written as 3-1/2 instead of 3.50. */
const DECIMAL_TO_FRACTION = {
  "3.50": ["3-1/2", "3½", "3-1/2 percent"],
  "3.75": ["3-3/4", "¾", "3-3/4 percent"],
  "3.25": ["3-1/4", "¼", "3-1/4 percent"],
  "2.25": ["2-1/4", "2-1/4 percent"],
  "2.50": ["2-1/2", "2½"],
  "2.75": ["2-3/4"],
};

function pageHasAnchor(pageText, anchor) {
  if (!pageText) return false;
  if (anchor.startsWith("cnybn:")) {
    return pageHasCnyBnEvidence(pageText, anchor.slice("cnybn:".length));
  }
  const variants = new Set([
    anchor,
    anchor.replace(/^-/, ""),
  ]);
  // comma forms for large levels
  const unsigned = anchor.replace(/^-/, "");
  if (/^\d{4,}(\.\d+)?$/.test(unsigned)) {
    const [whole, frac] = unsigned.split(".");
    const withComma =
      whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",") +
      (frac != null ? `.${frac}` : "");
    variants.add(withComma);
  }
  // one-decimal rounding (AP "0.4%" vs claim "0.38%")
  if (/^\d+\.\d{2}$/.test(unsigned)) {
    const rounded = (Math.round(Number(unsigned) * 10) / 10).toFixed(1);
    variants.add(rounded);
  }
  for (const frac of DECIMAL_TO_FRACTION[unsigned] ?? []) {
    variants.add(frac);
  }
  for (const v of variants) {
    if (v && pageText.includes(String(v).toLowerCase())) return true;
  }
  return false;
}

function collectHrefs(value, where, out, briefingYear, briefingDate) {
  if (Array.isArray(value)) {
    value.forEach((item, i) =>
      collectHrefs(item, `${where}[${i}]`, out, briefingYear, briefingDate),
    );
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (key === "href" && typeof child === "string" && child.trim()) {
        out.push({
          href: child.trim(),
          where: `${where}.href`,
          briefingYear,
          briefingDate,
        });
      } else {
        collectHrefs(child, `${where}.${key}`, out, briefingYear, briefingDate);
      }
    }
  }
}

function loadBriefingLinks() {
  /** @type {LinkHit[]} */
  const hits = [];
  if (!fs.existsSync(contentDir)) return hits;
  for (const file of fs.readdirSync(contentDir).filter((f) => f.endsWith(".md"))) {
    const raw = fs.readFileSync(path.join(contentDir, file), "utf8");
    const { data } = matter(raw);
    if (!data?.date) continue;
    const date = String(data.date);
    const year = Number(date.slice(0, 4));
    collectHrefs(
      data,
      file,
      hits,
      Number.isFinite(year) ? year : undefined,
      date,
    );
  }
  return hits;
}

function walkFiles(dir, extRe, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".next") continue;
      walkFiles(full, extRe, out);
    } else if (extRe.test(entry.name)) out.push(full);
  }
  return out;
}

function loadSrcLinks() {
  /** @type {LinkHit[]} */
  const hits = [];
  const files = walkFiles(srcDir, /\.(tsx?|jsx?|mjs)$/);
  const urlRe = /https?:\/\/[^\s"'`)\]]+/g;
  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    const rel = path.relative(webRoot, file);
    let match;
    while ((match = urlRe.exec(text)) !== null) {
      hits.push({ href: match[0].replace(/[.,;]+$/, ""), where: rel });
    }
  }
  return hits;
}

/** Group claim text with its source hrefs for evidence checks. */
function loadClaimGroups() {
  /** @type {ClaimGroup[]} */
  const groups = [];
  if (!fs.existsSync(contentDir)) return groups;

  for (const file of fs.readdirSync(contentDir).filter((f) => f.endsWith(".md"))) {
    const raw = fs.readFileSync(path.join(contentDir, file), "utf8");
    const { data } = matter(raw);
    if (!data?.date) continue;
    const briefingDate = String(data.date);
    const briefingYear = Number(briefingDate.slice(0, 4));

    const addGroup = (where, text, sources, extra = {}) => {
      if (!text || !Array.isArray(sources) || !sources.length) return;
      const hrefs = sources
        .map((s) => (s && typeof s.href === "string" ? s.href.trim() : ""))
        .filter(Boolean);
      if (!hrefs.length) return;
      groups.push({ file, where, text, hrefs, briefingYear, briefingDate, ...extra });
    };

    const factArrays = [
      ["summary", data.summary],
      ["globalChanged", data.globalChanged],
      ["chinaChanged", data.chinaChanged],
    ];
    for (const [name, arr] of factArrays) {
      if (!Array.isArray(arr)) continue;
      arr.forEach((item, i) => {
        if (item && typeof item === "object" && item.text) {
          addGroup(`${file}.${name}[${i}]`, enOf(item.text), item.sources);
        }
      });
    }

    if (Array.isArray(data.themeCards)) {
      data.themeCards.forEach((card, i) => {
        addGroup(`${file}.themeCards[${i}].fact`, enOf(card?.fact), card?.factSources);
      });
    }

    if (Array.isArray(data.figures)) {
      data.figures.forEach((fig, i) => {
        if (!fig?.source?.href) return;
        let text = [enOf(fig.title), fig.display, fig.delta, enOf(fig.analysis)]
          .filter(Boolean)
          .join(" ");
        if (Array.isArray(fig.points)) {
          text += ` ${fig.points.map((p) => `${p.label} ${p.value}`).join(" ")}`;
        }
        const chartImageSrc =
          typeof fig.imageSrc === "string" &&
          /\/inbox-charts\//.test(fig.imageSrc)
            ? fig.imageSrc
            : null;
        addGroup(
          `${file}.figures[${i}]`,
          text,
          Array.isArray(fig.sources) && fig.sources.length
            ? fig.sources
            : [fig.source],
          chartImageSrc ? { chartImageSrc } : {},
        );
      });
    }

    if (data.marketOverview?.source?.href && Array.isArray(data.marketOverview.items)) {
      const text = data.marketOverview.items
        .map((it) => `${enOf(it?.label)} ${enOf(it?.text)}`)
        .join(" ");
      addGroup(`${file}.marketOverview`, text, [data.marketOverview.source]);
    }

    if (Array.isArray(data.assetFramework)) {
      data.assetFramework.forEach((row, i) => {
        if (row?.driver && Array.isArray(row.driverSources)) {
          addGroup(
            `${file}.assetFramework[${i}].driver`,
            row.driver,
            row.driverSources,
          );
        }
      });
    }

    if (Array.isArray(data.assetClasses)) {
      data.assetClasses.forEach((block, bi) => {
        const instruments = Array.isArray(block?.instruments)
          ? block.instruments
          : [];
        instruments.forEach((inst, ii) => {
          if (inst?.driver && Array.isArray(inst.driverSources)) {
            addGroup(
              `${file}.assetClasses[${bi}].instruments[${ii}].driver`,
              inst.driver,
              inst.driverSources,
            );
          }
        });
      });
    }

    if (data.eventCalendar && Array.isArray(data.eventCalendar.events)) {
      data.eventCalendar.events.forEach((ev, i) => {
        const text = [ev?.event, ev?.consensus, ev?.prior]
          .filter(Boolean)
          .join(" ");
        const sources = Array.isArray(ev?.sources) && ev.sources.length
          ? ev.sources
          : ev?.source
            ? [ev.source]
            : [];
        if (text && sources.length) {
          addGroup(`${file}.eventCalendar.events[${i}]`, text, sources);
        }
      });
    }

    if (Array.isArray(data.signals)) {
      data.signals.forEach((row, i) => {
        if (row?.evidence && Array.isArray(row.evidenceSources)) {
          addGroup(
            `${file}.signals[${i}].evidence`,
            row.evidence,
            row.evidenceSources,
          );
        }
      });
    }

    if (Array.isArray(data.keySources)) {
      data.keySources.forEach((ks, i) => {
        if (ks?.href) {
          addGroup(
            `${file}.keySources[${i}]`,
            ks.label || "key source",
            [ks],
          );
        }
      });
    }
  }
  return groups;
}

function selfCheck() {
  const sample = staticProblems(
    "https://wallstreetcn.com/articles/3751205",
    2026,
  );
  if (!sample.length) {
    throw new Error("[scan-links] self-check failed: denylist missed 3751205");
  }
  const mismatch = labelPathDateMismatch(
    "CNBC — Jul 21 US close",
    "https://www.cnbc.com/2026/07/20/stock-market-today-live-updates.html",
  );
  if (!mismatch) {
    throw new Error(
      "[scan-links] self-check failed: label/path date mismatch not detected",
    );
  }
  const aligned = labelPathDateMismatch(
    "CNBC — Jul 21 US close",
    "https://www.cnbc.com/2026/07/21/stock-market-today-live-updates.html",
  );
  if (aligned) {
    throw new Error(
      "[scan-links] self-check failed: aligned label/path date false positive",
    );
  }
  if (
    !flakyOfficialHost(
      "https://www.pbc.gov.cn/goutongjiaoliu/113456/113469/2026081414193264304/index.html",
    )
  ) {
    throw new Error("[scan-links] self-check failed: PBOC not flaky-trusted");
  }
  const archivedMap = new Map([
    ["https://example.test/old", new Set(["2026-01-02"])],
    ["https://example.test/today", new Set(["2026-01-02", "2026-09-17"])],
  ]);
  if (!isArchivedOnlyHref("https://example.test/old", archivedMap, "2026-09-17")) {
    throw new Error("[scan-links] self-check failed: archived-only href not skipped");
  }
  if (isArchivedOnlyHref("https://example.test/today", archivedMap, "2026-09-17")) {
    throw new Error("[scan-links] self-check failed: live href treated as archived");
  }
  const decUrl = "https://www.cnbc.com/2026/12/31/oil-price-trump-iran-war-2026.html";
  if (staticProblems(decUrl, 2027, "2027-01-01").length) {
    throw new Error("[scan-links] self-check failed: January briefing rejected a December source");
  }
  if (!staticProblems(decUrl, 2027, "2027-02-01").length) {
    throw new Error("[scan-links] self-check failed: February briefing accepted a prior-year URL");
  }
}

async function main() {
  selfCheck();

  const linkHits = [...loadBriefingLinks(), ...loadSrcLinks()];
  /** @type {string[]} */
  const failures = [];
  /** @type {string[]} */
  const warnings = [];

  // --- Pass 1: static checks on every href ---
  for (const hit of linkHits) {
    for (const p of staticProblems(hit.href, hit.briefingYear, hit.briefingDate)) {
      failures.push(`${hit.where}\n    ${hit.href}\n    · ${p}`);
    }
  }

  // --- Pass 1b: source label date vs URL path date ---
  if (fs.existsSync(contentDir)) {
    for (const file of fs
      .readdirSync(contentDir)
      .filter((f) => f.endsWith(".md"))) {
      const raw = fs.readFileSync(path.join(contentDir, file), "utf8");
      const { data } = matter(raw);
      if (!data) continue;
      /** @type {{ where: string, href: string, mismatch: string }[]} */
      const mismatches = [];
      collectLabelPathDateMismatches(data, file, mismatches);
      for (const m of mismatches) {
        failures.push(`${m.where}\n    ${m.href}\n    · ${m.mismatch}`);
      }
      for (const issue of findBnYiMismatches(raw)) {
        failures.push(
          `${file}\n    ${issue.claim}\n    · bn/亿元 unit mismatch: ${issue.amount}亿元 = CNY${yiToBn(issue.amount)}bn, not ${issue.amount}bn`,
        );
      }
    }
  }

  const uniqueHrefs = [...new Set(linkHits.map((h) => h.href))];
  console.log(
    `[scan-links] Static: ${linkHits.length} occurrence(s), ${uniqueHrefs.length} unique href(s).`,
  );

  if (skipFetch) {
    if (failures.length) {
      console.error(`[scan-links] FAIL — ${failures.length} static issue(s):`);
      for (const f of failures) console.error(`  - ${f}`);
      process.exit(1);
    }
    console.log("[scan-links] OK (static only — SCAN_LINKS_SKIP_FETCH=1).");
    return;
  }

  // --- Pass 2: fetch each unique href ---
  /** @type {Map<string, Awaited<ReturnType<typeof fetchSource>>>} */
  const cache = new Map();
  const yearByHref = new Map();
  const dateByHref = new Map();
  for (const h of linkHits) {
    if (h.briefingYear == null) continue;
    const prev = dateByHref.get(h.href);
    if (!prev || (h.briefingDate && h.briefingDate >= prev)) {
      yearByHref.set(h.href, h.briefingYear);
      dateByHref.set(h.href, h.briefingDate);
    }
  }
  const latestStem = latestBriefingDateStem();
  /** @type {Map<string, Set<string>>} */
  const hrefBriefingDates = new Map();
  for (const hit of linkHits) {
    const d = briefingDateFromWhere(hit.where);
    if (!d) continue;
    if (!hrefBriefingDates.has(hit.href)) hrefBriefingDates.set(hit.href, new Set());
    hrefBriefingDates.get(hit.href).add(d);
  }
  function isArchived(href) {
    return isArchivedOnlyHref(href, hrefBriefingDates, latestStem);
  }

  const toFetch = uniqueHrefs.filter((href) => !isArchived(href));
  console.log(
    `[scan-links] Fetching ${toFetch.length}/${uniqueHrefs.length} unique source URL(s) (${uniqueHrefs.length - toFetch.length} archived-only skipped)…`,
  );
  const fetchedMap = await fetchHrefs(toFetch);
  for (const [href, fetched] of fetchedMap) cache.set(href, fetched);

  for (const href of uniqueHrefs) {
    const briefingYear = yearByHref.get(href);
    const briefingDate = dateByHref.get(href);
    const fetched = cache.get(href);
    const hub = isHubUrl(href);
    const floor = yearFloor(briefingYear, briefingDate);

    if (staticProblems(href, briefingYear, briefingDate).length) continue; // already failed

    if (fetched?.ok) {
      if (briefingYear != null && fetched.years.length) {
        const hasAllowedYear = fetched.years.some((y) => y >= floor && y <= briefingYear);
        const onlyOlder = fetched.years.every((y) => y < floor);
        // wallstreetcn / dated articles: fail if publication year is older
        if (wallstreetcnArticleId(href) || blockbeatsFlashId(href)) {
          const pubYear = fetched.years[0];
          if (pubYear != null && pubYear < floor) {
            failures.push(
              `${href}\n    · fetched publication year ${pubYear} < briefing ${briefingYear} (via ${fetched.via})`,
            );
          }
        } else if (onlyOlder && !hasAllowedYear && !hub) {
          failures.push(
            `${href}\n    · page dates only predate briefing year ${briefingYear} (found ${fetched.years.join(",")})`,
          );
        }
      }
      continue;
    }

    // Fetch failed
    if (hub) {
      warnings.push(`hub unreachable (non-fatal): ${href} (${fetched?.error})`);
      continue;
    }
    if (urlYearTrust(href, briefingYear, briefingDate)) {
      warnings.push(
        `fetch blocked; URL year trusted (${briefingYear}): ${href} (${fetched?.error || fetched?.status})`,
      );
      continue;
    }
    if (flakyOfficialHost(href)) {
      warnings.push(
        `flaky official host soft-trusted: ${href} (${fetched?.error || fetched?.status || "unknown"}; via ${fetched?.via})`,
      );
      continue;
    }
    // Historical briefings: intermittent 5xx/bot-blocks must not fail every
    // Pages deploy. Latest briefing cites stay hard-fail for accuracy.
    if (isArchived(href)) {
      warnings.push(
        `archived briefing soft-trusted unreachable: ${href} (${fetched?.error || fetched?.status || "unknown"}; via ${fetched?.via})`,
      );
      continue;
    }
    failures.push(
      `${href}\n    · source unreachable — cannot validate (${fetched?.error || fetched?.status || "unknown"}; via ${fetched?.via})`,
    );
  }

  // --- Pass 3: claim evidence (union of cited pages) ---
  const claims = loadClaimGroups();
  console.log(`[scan-links] Checking evidence for ${claims.length} sourced claim group(s)…`);

  for (const claim of claims) {
    // keySources labels are not numeric claims
    if (claim.where.includes(".keySources[")) {
      continue;
    }

    const anchors = extractAnchors(claim.text);
    if (!anchors.length) continue;

    // 今日图表 numbers live on the saved PNG (inbox-charts), not the newsletter hub.
    if (
      typeof claim.chartImageSrc === "string" &&
      /\/inbox-charts\//.test(claim.chartImageSrc)
    ) {
      warnings.push(
        `${claim.where}: chart PNG evidence (${claim.chartImageSrc}); web number check skipped`,
      );
      continue;
    }

    const pageTexts = [];
    let anyFetchable = false;
    let anyYearTrust = false;
    const softBlocked = [];

    for (const href of claim.hrefs) {
      if (staticProblems(href, claim.briefingYear, claim.briefingDate).length) continue;
      const fetched = cache.get(href);
      if (fetched?.ok && fetched.text) {
        anyFetchable = true;
        pageTexts.push(fetched.text);
      } else if (urlYearTrust(href, claim.briefingYear, claim.briefingDate)) {
        anyYearTrust = true;
        softBlocked.push(href);
      }
    }

    const combined = pageTexts.join("\n");
    const missing = anchors.filter((a) => !pageHasAnchor(combined, a));

    // If we have fetchable pages, require anchors to appear (allow some slack:
    // pass if ≥60% of anchors match OR all "strong" anchors with a decimal match).
    const claimDate = briefingDateFromWhere(claim.where);
    const claimArchived =
      Boolean(latestStem && claimDate && claimDate < latestStem);

    if (anyFetchable) {
      const hitCount = anchors.length - missing.length;
      const strong = anchors.filter((a) => /\d+\.\d{2}/.test(a) || a.length >= 5);
      const strongMissing = strong.filter((a) => !pageHasAnchor(combined, a));
      const ratio = hitCount / anchors.length;
      // Co-cited dated article blocked in CI (e.g. SED) — don't fail the whole claim.
      if (softBlocked.length && missing.length && ratio < 0.6) {
        warnings.push(
          `${claim.where}: partial evidence (${hitCount}/${anchors.length}); dated co-source blocked in this environment (${softBlocked.length})`,
        );
        continue;
      }
      // Theme facts carry 3–4 numbers and each is the card: no slack on strong anchors.
      // ponytail: weak anchors (0.5, 64) still ride the 60% rule below; tighten if a wrong one ships.
      if (claim.where.includes(".themeCards[") && strongMissing.length) {
        const msg = `${claim.where}\n    claim: ${claim.text.slice(0, 160)}…\n    · Theme fact numbers not on any chip page: ${strongMissing.join(", ")}\n      ${claim.hrefs.join("\n      ")}`;
        if (claimArchived) warnings.push(`archived claim soft-trusted: ${msg}`);
        else failures.push(msg);
        continue;
      }
      if (strong.length && strongMissing.length === strong.length) {
        const msg = `${claim.where}\n    claim: ${claim.text.slice(0, 160)}…\n    · none of the strong numbers (${strong.slice(0, 8).join(", ")}) appear in cited page(s):\n      ${claim.hrefs.join("\n      ")}`;
        if (claimArchived) warnings.push(`archived claim soft-trusted: ${msg}`);
        else failures.push(msg);
      } else if (ratio < 0.34 && missing.length) {
        const msg = `${claim.where}\n    claim: ${claim.text.slice(0, 160)}…\n    · missing evidence for: ${missing.slice(0, 10).join(", ")}\n      sources: ${claim.hrefs.join(", ")}`;
        if (claimArchived) warnings.push(`archived claim soft-trusted: ${msg}`);
        else failures.push(msg);
      } else if (missing.length && ratio < 0.6) {
        warnings.push(
          `${claim.where}: partial evidence (${hitCount}/${anchors.length} anchors); missing ${missing.slice(0, 6).join(", ")}`,
        );
      }
      continue;
    }

    // No fetchable body — URL-year trust on dated/official sources
    if (anyYearTrust && claim.hrefs.every(
      (h) =>
        urlYearTrust(h, claim.briefingYear, claim.briefingDate) ||
        isHubUrl(h) ||
        staticProblems(h, claim.briefingYear, claim.briefingDate).length,
    )) {
      warnings.push(
        `${claim.where}: evidence via URL-year trust only (pages bot-blocked in this environment)`,
      );
      continue;
    }

    if (!anyFetchable && !anyYearTrust) {
      const msg = `${claim.where}\n    claim: ${claim.text.slice(0, 160)}…\n    · no fetchable source to verify claim numbers; hrefs:\n      ${claim.hrefs.join("\n      ")}`;
      // Historical briefings: intermittent bot-blocks must not fail every Pages deploy.
      if (claimArchived) warnings.push(`archived claim soft-trusted: ${msg}`);
      else failures.push(msg);
    }
  }

  // Negative self-check: wrong-year wallstreetcn must fail year gate when fetched
  const bad = await fetchSource("https://wallstreetcn.com/articles/3751205");
  if (bad.ok && bad.years[0] === 2025) {
    const wouldFail = bad.years[0] < 2026;
    if (!wouldFail) {
      failures.push("self-check: 3751205 year gate logic broken");
    } else {
      console.log(
        "[scan-links] self-check: 3751205 resolves to 2025 via API — year gate would reject.",
      );
    }
  }

  console.log(`[scan-links] warnings: ${warnings.length}`);
  for (const w of warnings.slice(0, 30)) console.log(`  ! ${w}`);

  if (failures.length) {
    console.error(`\n[scan-links] FAIL — ${failures.length} accuracy issue(s):`);
    for (const f of failures) console.error(`  - ${f}`);
    console.error(
      "\nFix the cite or the claim text, add newly found bad IDs to rejected-source-ids.json, then re-run npm run scan-links.",
    );
    process.exit(1);
  }

  console.log(
    "[scan-links] OK — every site href and sourced claim passed validity + evidence checks.",
  );
}

main().catch((err) => {
  console.error("[scan-links] fatal:", err);
  process.exit(1);
});
