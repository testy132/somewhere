# Kittara

**Loan, SIP and investment calculator.** A free, private finance calculator: loan EMI, SIP and lump sum or fixed deposit returns, with a year-by-year breakdown in the visitor's currency.

Every page is pre-rendered as static HTML (`output: "export"`), so the site can be served from any CDN for close to nothing. All calculations run in the browser; nothing a user types is sent anywhere.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server at http://localhost:3000 |
| `pnpm test` | Unit tests for every calculation (Vitest) |
| `pnpm build` | Static export into `out/` |
| `pnpm test:e2e` | Playwright on desktop + mobile against `out/`, including an axe accessibility scan of every page (run `pnpm build` first) |
| `pnpm check` | Everything CI runs, in order |

## Layout

```
src/lib/calc/finance.ts   EMI, SIP and lump sum maths + Zod input schemas, tested in finance.test.ts
src/lib/validate.ts       Shared number validation
src/lib/currency.ts       Currency detection (time zone, then browser language) and the picker's list
src/lib/format.ts         Locale-aware number and money formatting; the saved currency choice
src/lib/calculators.ts    The list of calculators: URL, SEO title/description, intro, formula text, FAQs
src/components/finance-calculator.tsx  Fields and maths per calculator, sliders, result panel, yearly table
src/app/[calc]/           One page per calculator (e.g. /sip-calculator/) with its share image
src/app/                  Home (links to every calculator), about, contact, privacy, terms, sitemap.xml, robots.txt
```

UI components never compute: they validate with a schema from `src/lib/calc`, call the pure function, and format the result.

## Configuration

See `.env.example`. Analytics and Search Console verification switch on only when their variable is set. Google Analytics uses Consent Mode with a cookie banner.

### Ads (Google AdSense and Adsterra)

1. Paste the codes into `src/config/ads.ts`: the AdSense client and unit ids, the Adsterra banner keys and script URLs, the Adsterra native banner script and container id, and any Adsterra `ads.txt` lines.
2. Choose which network fills each slot in `PLACEMENTS` in the same file.
3. Ads are on by default; build with `NEXT_PUBLIC_ADS_ENABLED=false` to turn them all off. The popunder and social bar load on every page, and the native banner shows once at the end of every page.

A slot with no codes renders nothing. Slots sit below the calculator, in the sidebar beside the FAQ and at the end of every page, never beside inputs or buttons. Adsterra banners run in sandboxed frames, so an ad cannot redirect the page by itself. `/ads.txt` is generated from the same file.

Before showing AdSense ads to UK/EEA visitors, turn on Google's consent message in AdSense → Privacy & messaging.

## Deploying

- **Cloudflare Pages:** build command `pnpm build`, output directory `out`. Security headers come from `public/_headers`.
- **Vercel:** framework preset Next.js; headers come from `vercel.json`.

Set `NEXT_PUBLIC_SITE_URL` to the real domain before the first production build, then submit `https://<domain>/sitemap.xml` in Google Search Console.
