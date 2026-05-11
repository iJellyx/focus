// Lightweight server-side fetch helpers.
// Meta Ad Library pages are JS-heavy and may not yield much; we capture
// what we can and let Claude work with the rest of the strategist's input.

import * as cheerio from "cheerio";

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

async function fetchText(url: string, timeoutMs = 8000): Promise<string | null> {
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
  const html = await fetchText(normalised);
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

    // Extract significant body text (after stripping nav/footer/scripts)
    $("script, style, noscript, nav, footer, header").remove();
    const bodyText = $("body")
      .text()
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 2500);

    // Look for offer/promo signals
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
${bodyText.slice(0, 1500)}`;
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

  const blocks: string[] = [];
  for (let i = 0; i < filtered.length; i++) {
    const ad = filtered[i];
    blocks.push(`### Ad ${i + 1}`);
    if (ad.url) blocks.push(`URL: ${ad.url}`);

    if (ad.url && ad.url.includes("facebook.com/ads/library")) {
      // Try to extract page info from the URL params
      try {
        const u = new URL(ad.url);
        const pageId = u.searchParams.get("view_all_page_id") || u.searchParams.get("id");
        const country = u.searchParams.get("country");
        const search = u.searchParams.get("q");
        const metadata: string[] = [];
        if (pageId) metadata.push(`page_id=${pageId}`);
        if (country) metadata.push(`country=${country}`);
        if (search) metadata.push(`query=${search}`);
        if (metadata.length) blocks.push(`Metadata: ${metadata.join(", ")}`);
      } catch {
        /* ignore */
      }

      // Attempt fetch — usually returns JS shell, but try.
      const html = await fetchText(ad.url, 6000);
      if (html) {
        const $ = cheerio.load(html);
        const title = $("title").first().text().trim();
        if (title && !/login|facebook/i.test(title)) {
          blocks.push(`Page title: ${title}`);
        }
        // Find readable text
        $("script, style, noscript").remove();
        const text = $("body")
          .text()
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 600);
        if (text.length > 80 && !/please enable javascript/i.test(text)) {
          blocks.push(`Extracted text: ${text}`);
        } else {
          blocks.push(
            `Note: Meta Ad Library page could not be scraped (JS-hydrated). Strategist's notes (if any) below.`
          );
        }
      } else {
        blocks.push(
          `Note: Meta Ad Library page could not be fetched. Strategist's notes (if any) below.`
        );
      }
    } else if (ad.url) {
      // Non-Meta URL — just try to fetch
      const html = await fetchText(ad.url, 6000);
      if (html) {
        const $ = cheerio.load(html);
        const title = $("title").first().text().trim();
        if (title) blocks.push(`Page title: ${title}`);
      }
    }

    if (ad.note) blocks.push(`Strategist note: ${ad.note}`);
    blocks.push("");
  }

  return blocks.join("\n");
}
