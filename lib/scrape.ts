// Lightweight server-side fetch helpers. Kept aggressive on timeouts so the
// /api/audits/[id]/generate function stays well inside Vercel's serverless
// function duration limit.
//
// Meta Ad Library pages are JS-hydrated and almost never yield useful HTML
// from a plain fetch — we used to attempt it but it cost 5–10s per ad URL
// for near-zero return. Now we just summarise the URLs + strategist notes
// for Claude. The agency-side note is the canonical input for ad analysis.

import * as cheerio from "cheerio";

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

async function fetchText(url: string, timeoutMs = 5000): Promise<string | null> {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "text/html,*/*" },
      signal: ctrl.signal,
      redirect: "follow",
    });
    clearTimeout(t);
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

export async function fetchWebsiteSnapshot(url: string): Promise<string> {
  if (!url) return "";
  const normalised = url.startsWith("http") ? url : `https://${url}`;
  const html = await fetchText(normalised, 5000);
  if (!html) return `[Could not fetch ${normalised} — agency to audit landing pages live.]`;

  try {
    const $ = cheerio.load(html);
    const title = $("title").first().text().trim();
    const description =
      $('meta[name="description"]').attr("content") ||
      $('meta[property="og:description"]').attr("content") ||
      "";
    const h1 = $("h1").map((_, el) => $(el).text().trim()).get().slice(0, 5);
    const h2 = $("h2").map((_, el) => $(el).text().trim()).get().slice(0, 8);

    $("script, style, noscript, nav, footer, header").remove();
    const bodyText = $("body")
      .text()
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 2000);

    const offerCues = bodyText.match(
      /\b(\d{1,2}\s*%\s*off|free\s+shipping|free\s+gift|buy\s+\d\s+get|bogo|subscribe\s+(?:and|&)\s+save|first[\s-]?order)/gi
    );
    const pricingCues = bodyText.match(/[€£$]\s?\d{1,4}(?:[.,]\d{2})?/g);

    return `Title: ${title}
Description: ${description}
H1s: ${h1.join(" | ") || "(none extracted)"}
H2s: ${h2.join(" | ") || "(none extracted)"}
Offer cues found: ${offerCues ? offerCues.slice(0, 8).join(", ") : "(none detected)"}
Pricing cues found: ${pricingCues ? Array.from(new Set(pricingCues)).slice(0, 8).join(", ") : "(none detected)"}
Body excerpt:
${bodyText.slice(0, 1200)}`;
  } catch {
    return `[Could not parse ${normalised}.]`;
  }
}

export async function fetchAdLibrarySnapshot(
  ads: { url: string; note: string }[]
): Promise<string> {
  if (!ads || ads.length === 0) return "";
  const filtered = ads.filter((a) => a.url || a.note);
  if (filtered.length === 0) return "";

  // No HTTP fetch — Meta Ad Library blocks server-side scraping in practice.
  // Just structure the URLs + strategist notes for Claude.
  const blocks: string[] = [];
  for (let i = 0; i < filtered.length; i++) {
    const ad = filtered[i];
    blocks.push(`### Ad ${i + 1}`);
    if (ad.url) {
      blocks.push(`URL: ${ad.url}`);
      // Pull any useful metadata from the URL itself
      try {
        const u = new URL(ad.url);
        const meta: string[] = [];
        const pageId = u.searchParams.get("view_all_page_id") || u.searchParams.get("id");
        const country = u.searchParams.get("country");
        const search = u.searchParams.get("q");
        if (pageId) meta.push(`page_id=${pageId}`);
        if (country) meta.push(`country=${country}`);
        if (search) meta.push(`query=${search}`);
        if (meta.length) blocks.push(`URL metadata: ${meta.join(", ")}`);
      } catch {
        /* ignore */
      }
    }
    if (ad.note) {
      blocks.push(`Strategist note: ${ad.note}`);
    } else {
      blocks.push(`Strategist note: [none — Meta Ad Library page contents not scrapable; rely on category and brand context]`);
    }
    blocks.push("");
  }
  return blocks.join("\n");
}
