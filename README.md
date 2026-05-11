# Social Enviro — FOCUS Audits (v2)

AI-driven new-customer-acquisition audit tool for prospect brands. Strategist enters the prospect's blended numbers, website, hero product, and Meta Ad Library URLs; Claude runs the FOCUS framework against everything and produces an editable draft; strategist reviews and locks; prospect views a polished branded audit at a shareable URL.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Supabase (`focus_audits` table) for audit storage
- Anthropic Claude Sonnet 4.6 for the FOCUS analysis
- `cheerio` for lightweight server-side scraping (website + Meta Ad Library, best-effort)
- Vercel hosting

## Required environment variables

Set these on Vercel → Project → Settings → Environment Variables, scoped to **Production** (and **Preview** if you want preview deploys to work):

| Name | Value source |
|---|---|
| `FOCUS_PASSWORD` | Whatever shared team password gates the agency-facing pages. |
| `ANTHROPIC_API_KEY` | https://console.anthropic.com/settings/keys |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase dashboard → Project Settings → API → Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase dashboard → Project Settings → API → `service_role` key (Reveal & copy). **Server-side only — never expose this.** |

After setting/changing env vars, trigger a redeploy.

## Routes

| Path | Gated? | Purpose |
|---|---|---|
| `/login` | Public | Password entry. |
| `/` | Gated | Dashboard listing prospect audits. |
| `/new` | Gated | Intake form — creates audit + kicks off AI run. |
| `/audit/[id]/draft` | Gated | Editable AI-generated draft. Auto-saves. |
| `/audit/[id]` | **Public** | Prospect-facing audit (only renders if status=`final`). |
| `/api/auth` | Public | Password validation. |
| `/api/audits/*` | Gated by middleware | CRUD + AI run + lock. |

## Flow

1. Strategist clicks **+ New audit** on the dashboard.
2. Fills in brand basics, blended numbers, ad library URLs (each with a fallback note field), competitors, anything else worth flagging.
3. Hits **Create audit & run AI** — backend creates a row, redirects to `/audit/<slug>/draft?generate=1`.
4. Draft page fetches the website + tries to scrape ad library URLs, sends everything to Claude with the FOCUS system prompt, writes the structured analysis back to Supabase.
5. Strategist reviews every section. Any field can be edited. Auto-saves every ~800ms.
6. Strategist hits **Lock & share** → status flips to `final`, redirects to `/audit/<slug>`.
7. That URL is the prospect-facing audit. No login. Brand presentation. Print to PDF button.

## Meta Ad Library scraping

Meta's Ad Library pages are JS-hydrated and aggressive about blocking server-side fetches. The current implementation extracts URL query metadata (page_id, country, query) and attempts a fetch — usually the fetch returns either a login redirect or an empty JS shell. The strategist's per-URL note field is the canonical input the AI relies on for now.

Future upgrade: wire in Apify's [Meta Ads Library actor](https://apify.com/apify/facebook-ads-library) for reliable extraction (~$20/mo).

## Local development

```bash
npm install
cp .env.example .env.local   # if you add an example file
# add the 4 env vars to .env.local
npm run dev
```

Open http://localhost:3000.

## Cost

Per audit at Claude Sonnet 4.6 pricing (input ~5–10K tokens, output ~2–4K tokens): roughly **$0.05–$0.20**. Free plan on Supabase + Vercel covers a comfortable agency workload.
