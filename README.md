# Social Enviro — FOCUS Framework app

Stateless web app for crafting new-customer-acquisition strategies using the FOCUS Framework (Funnel · Offer · Creative · Unit Economics · Scale).

## Stack
- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Server-side password gate (cookie-based, edge middleware)
- Print-to-PDF via browser print stylesheet
- No database — form state persists to `localStorage`

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Password

The app is gated by a single shared password. Default is `social-enviro-2026`.

To change it, set the `FOCUS_PASSWORD` environment variable on Vercel:

1. Vercel dashboard → project → Settings → Environment Variables
2. Add `FOCUS_PASSWORD` with the new value, scoped to Production
3. Redeploy

## How it works
1. Strategist enters the password and lands on the form.
2. Fills in Brand basics, F, O, C, U, S sections.
3. Hits **Generate action plan** — the page swaps to the artefact view.
4. **Print to PDF** uses the browser print dialog with a custom stylesheet that hides nav and chrome.
5. **Edit again** swaps back to the form (state persists across the toggle and across page reloads via localStorage).

## Deployment
Deployed to Vercel. The `deploy_to_vercel` integration handles builds and deploys.
