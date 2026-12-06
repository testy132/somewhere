# Kittara

**Tools for everyday work.** 26 free, private, browser-based tools: the 25 MVP tools for dates, time zones, work hours, pay, everyday maths, text and developer tasks, plus an all-in-one basic and scientific calculator.

Every page is pre-rendered as static HTML (`output: "export"`), so the site can be served from any CDN for close to nothing. All tool logic runs in the browser; nothing a user types is sent anywhere.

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
src/lib/calc/          Pure calculation + Zod input schemas, one file per area, each with *.test.ts
src/lib/validate.ts    Shared input validation (numbers, dates, times, time zones)
src/lib/currency.ts    Currency detection (time zone, then browser language) and the picker's list
src/lib/format.ts      Locale-aware number, money and date formatting; the saved currency choice
src/lib/calc/expression.ts  Safe calculator parser (no eval) behind the All-in-One Calculator
src/lib/tools/registry.ts  The single list of tools: URL, SEO title/description, docs, FAQs, related tools
src/components/tool-ui.tsx Shared tool frame: inputs, examples, reset, result, copy, errors
src/components/tools/  One UI component per tool, grouped by category, mapped in index.tsx
src/app/               Home, /[category]/, /[category]/[tool]/, privacy, sitemap.xml, robots.txt
```

UI components never compute: they validate with a schema from `src/lib/calc`, call the pure function, and format the result.

## Adding a tool

1. Write the logic and its Zod schema in `src/lib/calc/<area>.ts`, with tests.
2. Add the UI in `src/components/tools/<area>.tsx` using `ToolLayout`, `Result` and the field components.
3. Register the component in `src/components/tools/index.tsx` and the tool in `src/lib/tools/registry.ts`.

The build fails if a registered tool has no component, and the registry tests check SEO lengths, unique titles and related-tool links. Only register a tool once it is finished and tested: registered tools are published.

## Configuration

See `.env.example`. Analytics and Search Console verification switch on only when their variable is set. Google Analytics uses Consent Mode with a cookie banner.

### Ads (Google AdSense and Adsterra)

1. Paste the codes into `src/config/ads.ts`: the AdSense client and unit ids, the Adsterra banner keys and script URLs, the Adsterra native banner script and container id, and any Adsterra `ads.txt` lines.
2. Choose which network fills each slot in `PLACEMENTS` in the same file.
3. Ads are on by default; build with `NEXT_PUBLIC_ADS_ENABLED=false` to turn them all off. The popunder and social bar load on every page, and the native banner shows once at the end of every page.

A slot with no codes renders nothing. Slots sit below the tool, in the sidebar under related tools, after the docs, mid-homepage and under category lists, never beside inputs or buttons. Adsterra banners run in sandboxed frames, so an ad cannot redirect the page by itself. `/ads.txt` is generated from the same file.

Before showing AdSense ads to UK/EEA visitors, turn on Google's consent message in AdSense → Privacy & messaging.

## Deploying

- **Cloudflare Pages:** build command `pnpm build`, output directory `out`. Security headers come from `public/_headers`.
- **Vercel:** framework preset Next.js; headers come from `vercel.json`.

Set `NEXT_PUBLIC_SITE_URL` to the real domain before the first production build, then submit `https://<domain>/sitemap.xml` in Google Search Console.
