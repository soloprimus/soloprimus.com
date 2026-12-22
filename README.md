# SOLO PRIMUS · 凌霄

Personal website of Solo Primus (凌霄): essays on investing, AI, and self-improvement.
English is served at `/`, Chinese at `/zh/`.

The homepage entry `/` defaults to Chinese for Cloudflare country code `CN` (mainland China), and English everywhere else, including Hong Kong, Macao and Taiwan. Missing geolocation falls back to English. Explicit `/zh/` and article URLs retain their requested language. Header/footer language switches use `?lang=en` or `?lang=zh` and remember a deliberate choice for one year in a first-party cookie, overriding the geographic default. Search crawlers retain stable URLs. Homepage negotiation and language-choice responses are not cached; feeds, assets and visitor statistics are unchanged. Country comes from trusted `request.cf.country`, not browser language or a client-supplied header.

I’m Dr. Solo Primus, Assistant Professor. The English slogan is “One person. Three levers. Unlimited upside.” The Chinese homepage uses its own voice: “独行有道 · 借力登高 · 凌霄无界”. The site is organized around investing, AI, and self-improvement.

## RSS and follow links

The feeds already belong to this website. Use these exact URLs in a reader or in the RSS links:

- English: `https://soloprimus.com/feed.xml`
- Chinese: `https://soloprimus.com/zh/feed.xml`

`node scripts/build.mjs` generates both feeds from `content/essays/`, including full article text, publication dates, and stable article URLs. Publish the generated XML with each update. No third-party RSS service or Substack feed URL is required. `_headers` serves both feeds as `application/rss+xml` with a five-minute cache.

All account URLs live in `SITE.links` in `content/site.mjs`. `SITE.socialPlatforms.en` and `.zh` control the footer lists. Every social entry uses a locally bundled platform logo, with its name in the tooltip and accessible label. A `null` URL without an available QR image renders a non-clickable icon with a small status dot and “Coming soon” / “即将开放” in its tooltip. Replace it with the real HTTPS account URL and rebuild to activate the link wherever it appears. For WeChat, use a working official-account landing page or article URL; do not invent an account URL.

`SITE.qrCodes` configures the supplied original QR images for WeChat, Douyin, and Xiaohongshu, bundled in `assets/images/social/`. An icon activates when its configured image exists at build time. Clicking it opens a keyboard-accessible dialog with the original image, account information where supplied, and a download link. Without JavaScript it opens the original image directly. Preserve the original pixels and colors rather than regenerating or retouching QR codes.

English homepage actions: Substack and X. Chinese homepage actions: Douyin and WeChat Official Account. The supplied account links are X (`https://x.com/thesoloprimus`), Substack (`https://substack.com/@soloprimus`), GitHub (`https://github.com/soloprimus`), and YouTube (`https://www.youtube.com/@SoloPrimus`).

## Publish a new essay

1. Add a Markdown file to `content/essays/`, named `<slug>.zh.md` or `<slug>.en.md`. Use lowercase letters, digits, and hyphens in the slug. An English and a Chinese file with the same slug are linked as translations of each other.
2. Start it with front matter:

   ```md
   ---
   title: 投资一定要有升维思维
   summary: One or two sentences shown in lists, search results, and share cards.
   topic: investing        # investing | ai | growth (self-improvement)
   date: 2026-09-08
   featured: 1             # optional; lower numbers appear first in “Start here”
   note: Optional disclaimer shown under the essay.
   title_en: Optional English title, used to list a Chinese-only essay on the English site
   summary_en: Optional English summary for the same purpose
   ---
   ```

3. Build:

   ```sh
   node scripts/og.mjs      # share images in assets/og/ (needs Chrome or Edge; set CHROME_PATH if not found)
   node scripts/build.mjs   # regenerates every page, feed.xml, and sitemap.xml
   ```

4. Commit everything, including the generated HTML, and push `main`.

Supported Markdown: `##`/`###` headings (three or more `##` headings add an “On this page” list), paragraphs, `**bold**`, `*italic*`, `==key sentence==` (brand highlight), `[links](https://…)`, `> quotes`, `-` and `1.` lists, `---` rules, local essay figures, and pipe tables with column alignment.

Store essay images under `assets/images/essays/<slug>/` and embed them with `![A descriptive caption](/assets/images/essays/<slug>/figure-en.png)` (English) or `![描述性中文图注](/assets/images/essays/<slug>/figure-zh.png)` (Chinese). **Language-matched figures rule:** English essays must use English-language charts/diagrams (`*-en.png`) and Chinese essays must use Chinese-language charts/diagrams (`*-zh.png`); never reuse a text-bearing figure across languages (text-free visual artworks/photos may be shared). Captions also provide alternative text. Images remain proportional, and wide tables scroll within the reading column on small screens. RSS image URLs are made absolute so figures work outside the website. Keep the original publication date and use the same slug for a complete English/Chinese pair; both the header and article byline link directly to the matching translation.

Node 22 or later is required for deployment tooling. The browser site uses no third-party runtime dependencies; Wrangler is a pinned development dependency.

### We-media import: October 7, 2026

Three previously unpublished manuscripts were imported from `soloprimus/we-media` at commit `79694bda4a820f259dafbae21f8838dd538af0ac`, each with a complete English edition and its original publication date:

- `dont-waste-your-life-being-ordinary`: 《不要浪费时间做一个普通人》, October 6.
- `give-one-thing-ten-years`: 《多年以后，你会后悔：为什么当初没有把一件事做十年？》, October 2.
- `waiting-is-not-compounding`: 《“长期主义”最大的误区：把永远等待，当成了永远复利》, October 2.

The first Chinese manuscript is unchanged apart from moving its title into front matter. Internal drafting notes were removed from the second. Website editions clarify the cited regret research, trading-cost interpretation, the conditions of the 8% compounding example, and stock-return concentration. The Nike editions correct Jefferies’ October 2 target from $75 to $60, distinguish restructuring charges from cash payments, identify the actual disclosed sources of margin improvement, and qualify the timing comparison as an illustrative calculation. Supporting references are linked within both editions. The original we-media manuscripts remain unchanged.

### We-media import: October 9, 2026

The October 8 manuscript on Li Lu and AI was imported from `soloprimus/we-media` at commit `ea78eab2f771fc951da75c4501bbd1f5623595d7` (Markdown blob `7fa8ec6b029a382d5ba7853857e3f62cd2141cf1`) as `li-lu-ai-and-human-judgment`. The Chinese body is unchanged; a complete English edition preserves all seven sections and the original publication date. Both editions use the existing article layout, reading-language links, and share-card template.

This is the author’s interpretation and further reflection, not a speech transcript; both editions identify that distinction. [Columbia Business School’s official event archive](https://business.columbia.edu/heilbrunn/events/graham-dodd-event) confirms Li Lu as the guest of the 36th Annual Graham & Dodd Luncheon in 2026. The October 5 speech date follows the source manuscript; the archive does not provide a full transcript or independently establish every attributed remark.

### We-media import: October 11, 2026

The October 10 essay on Peter Thiel and the October 11 essay on knowledge were imported from `soloprimus/we-media`, whose latest source commit at import was `c0138b352c408a17142770e16d64d0ed5cc09493`. They are published as `substance-over-status` and `what-counts-as-knowledge`, each with a Chinese original and a complete English edition. Both pairs use the site's language switch and existing article layout.

### English copyediting: October 11, 2026

All eleven website English editions were reviewed using [sloptrim](https://github.com/seyedehsanhadi/sloptrim/blob/38dbb7cb4e97de0b9bf157903c95bdcab016dda2/SKILL.md), version 0.9.4. Its detector placed them in the clean band; edits addressed flagged typography and specific wording while retaining factual caveats, technical terms, and intentional uses of domain language. Detector findings were treated as editing prompts, not evidence of authorship.

### We-media import: October 21, 2026

Three new manuscripts were imported from `soloprimus/we-media` at `fc4e35fb9dc1361418979e34ea1baa37bffb1df2`, with complete English editions, matching language links, and six share images: `what-makes-an-investment-bubble` (October 11; source revision October 12), `finding-your-way-out` (October 16), and `the-power-of-a-believable-story` (October 21). Drafting metadata and private writing-session URLs are excluded from published bodies. All fourteen English editions were reviewed with the pinned Sloptrim 0.9.4 instructions and detector; existing clean copy keeps its voice and intentional technical vocabulary.

The bubble editions correct the source's reversed account of Greenwood, Shleifer and You's crash-risk result, add the original research links, and make the unsupported market snapshot an explicit hypothetical rather than an asserted current diagnosis. They also distinguish earnings yields from realized equity returns, proxies from project returns, and operating-cash-flow funding from immunity to losses. Narrative editions distinguish Anthropic's official May 28 financing valuation from reported investor expectations and identify the Soros passage as interpretation. Hardship editions qualify the scarcity research, avoid implying that company liquidation guarantees protection of a personal home, remove an unsupported numerical comparison of decision accuracy, and fix the contradictory reference to which small experiment succeeded. Author anecdotes remain attributed personal accounts and are not independently verified. Editorial notes disclose substantive changes in both languages; original manuscripts in the source repository are unchanged.

### We-media import: November 1, 2026

Three manuscripts were imported from `soloprimus/we-media` at `fff3995`, each with matching Chinese and English editions: `conviction-as-a-hedge` (October 29), `a-finite-life` (October 31), and `understanding-darkness` (November 1). The last uses the author's newly confirmed title, 《见恶而不染，知暗而后明》, replacing the provisional source title. All six pages retain the shared essay template, reading tools, language links, and share-card design. Both RSS feeds, the homepage lists, and the sitemap include them. Internal drafting metadata and private conversation URLs are excluded.

The first two website editions qualify financial and behavioral analogies: temperament alone does not identify the cause of within-person changes; diversification is not restricted to assets moving in opposite directions; regression to the mean is not a timetable for a family's decline; credentials can convey information as well as reflect learning; and real-life flexibility lacks a financial option's contractual loss limit. The author's AI forecasts remain labeled judgments. Source links identify the relevant research and literary text.

The psychology essay received substantive editorial revision in both languages, disclosed in its article note: the critique addresses inadequate accounts of power rather than dismissing clinical care; treatment efficacy is distinguished from social-media reassurance; mental disorders are not equated with criminality or malice; extreme cases cannot establish prevalence or universal causal effects; and the proposed 1,000-case reading plan has no asserted neurological threshold. The five-section structure and focus on understanding manipulation for self-protection remain. The original manuscripts in `we-media` are unchanged. All 21 English editions were checked with the pinned Sloptrim workflow; existing copy was left intact where no revision was needed.

## Visitor statistics

The visitor section is between the follow band and footer on English and Chinese pages. `assets/js/visitor-globe.js` reads the same-origin `/api/visitors` endpoint; counters are never initialized with fabricated numbers. Unavailable statistics show a clear status message, and missing geolocation produces no invented markers.

`workers/index.mjs` records successful HTML document requests in a SQLite-backed Durable Object. The same IP counts once per California calendar day (`America/Los_Angeles`, including daylight saving time) and once in the all-time total, shared by both language versions. Known bots, feeds, images, API reads, redirects and 404 responses do not increase the count. These are unique IP estimates, rather than an exact count of individual people: shared networks and changing IPs affect the result. Historical traffic is not backfilled; the interface displays the start date. The browser formats dates and update times using the API's reporting timezone. The switch from Beijing time on October 4, 2026 preserves existing records: all visits collected before the switch fall on October 4 in both timezones.

An object-private random HMAC key deduplicates IPs. Only hashes, daily totals and geographic aggregates are stored; the counter does not persist raw IPs, GPS positions, user agents or browsing histories. Cloudflare supplies IP-based city and region names at the edge. City aggregates use coordinates rounded to 0.1 degrees; when no city is available, coordinates are rounded to two-degree cells. IP geolocation can describe a VPN or network exit rather than a reader's actual city. Day-level deduplication and geographic rows are retained for 14 days; all-time hashes and aggregate totals persist across releases. There is no external IP lookup service or tracking cookie. Previously counted readers can add their city on a later visit without increasing either visitor count. Legacy geographic aggregates remain available until city data is collected.

The native Canvas globe loads its local Natural Earth geometry near the viewport, renders at 30 fps while visible, stops offscreen or in hidden tabs, and respects reduced motion. Its city selector lists every available location for the current California calendar day, ordered by visitor count; neither the API nor browser truncates the city list. Long lists wrap and scroll within the existing section, and each city remains selectable on the globe. Its geography source and license are documented in `assets/data/README.md`.

Run `npm ci`, `npm test`, `npm run build`, and `npm run dev` to verify locally. Local development uses a separate storage namespace and may have placeholder edge geolocation; never seed production with local test visits.

## Article reading tools

Homepage "Essays worth starting with" lists are ordered by publication date, newest first, in both languages. Essays with the same date use slug as a stable tie-breaker; Chinese-only essays keep their separate English-homepage group. Cumulative unique-browser reader totals are shown beside each article, shared by matching English/Chinese slugs. The browser fetches the uncached, read-only `/api/reading-totals` endpoint on load and on a return to the page. Fetching totals does not create article reads or increase visitor totals. A service failure leaves the date-ordered list intact and does not invent counts.

Each essay also shows a cumulative unique-browser reader total, collected starting with the October 21, 2026 release. The existing heartbeat records a browser once per essay in `article_readers` and increments `article_read_totals` transactionally. Refreshes, repeat visits and language switches do not add readers; different browsers/devices or cleared browser storage may count again. This estimates people who opened an essay, not confirmed completions. Historical per-essay traffic is unavailable and is not invented or backfilled. These totals survive live-lease expiry and Worker redeployments and remain separate from site-wide IP-based visitor statistics.

Every English and Chinese essay includes a live reading label. Visible pages send a heartbeat to `/api/reading` every 20 seconds. An anonymous browser ID deduplicates tabs and both editions of the same essay; different essays count independently. Leases expire after 65 seconds without a heartbeat, so the label estimates concurrent readers rather than cumulative page views. Hidden pages stop sending heartbeats. SQLite stores these short-lived leases separately from historical visitor totals, and expired leases are removed on the next heartbeat. The API is same-origin, uncached, and excludes recognized bots. A failure displays an unavailable state rather than inventing a number.

Selecting article text reveals an underline toolbar, including across paragraphs, links and emphasis. Readers can remove a selected underline, clear all underlines in the current article, or undo a clear. Underlines are private to the current browser, saved per language and article in local storage; they are never sent to the server and do not sync between devices. Text quotes validate saved positions after article edits, and unique matching passages can be reattached. Storage failures keep underlines for the current visit and announce that saving was unavailable. `assets/js/article-reading.js` loads only on article pages.

## Layout

- `content/site.mjs`: pen names, links, and all interface copy in English and Chinese. Change a pen name here and rebuild.
- `content/essays/`: the essays.
- `scripts/build.mjs`, `scripts/markdown.mjs`: the static site generator.
- `scripts/og.mjs`: share images and `assets/apple-touch-icon.png`.
- `assets/css/site.css`, `assets/js/site.js`: styles, theme toggle, mobile menu, and essay filters.
- `assets/css/fonts.css`, `assets/fonts/`: self-hosted fonts.
- Generated output (listed in `scripts/generated-files.json`, don't edit by hand): `index.html`, `about/`, `essays/`, `zh/`, `404.html`, `feed.xml`, `zh/feed.xml`, `sitemap.xml`.
- `_redirects` sends the old `/dashboard` and `/pricing` URLs to `/essays/`. `_headers` sets long cache lifetimes for fonts and fingerprinted CSS and JS.

## Design

Typography follows jamesclear.com: a classic serif for reading (Minion Pro there, Crimson Pro here) and a geometric sans for headings and navigation (Europa there, Figtree here). Chinese pages set reading text in 思源宋体 (Noto Serif SC) and headings in the system 黑体 (PingFang SC or Microsoft YaHei). The Chinese homepage slogan uses 思源宋体 in three lines, with a copper final line; its share card follows the same treatment. Emphasis inside Chinese reading text uses 黑体, and key sentences use a copper highlight.

The palette keeps the copper accent of the mountain mark on warm white, with a matching dark theme. The home page explains each topic with a small static diagram: an investment thesis card, an AI framework connecting technology, industry, and applications, and a practice loop grounded in human nature and biology. The mountain sculpture rises once when the page opens and then stays still, so no pause control is needed; it doesn't move at all when the system asks for reduced motion.

`assets/images/mountain-sculpture.webp` was generated for this project from the approved mountain-and-path logo. `assets/images/mountain-mark.svg` is the vector mark.

## Run locally

```sh
python -m http.server 8790
```

Open `http://localhost:8790`. Links use root-relative paths, so serve the repository root.

## Deployment

Cloudflare Workers Builds deploys the existing `soloprimus-com` Worker from this repository. Generated pages remain committed at the repository root. The checked-in `wrangler.jsonc` adds the statistics Worker, static-assets binding and durable-object migration; `npx wrangler deploy` creates the SQLite namespace on the first release and preserves it on later deployments.

Keep the Worker name and existing domain unchanged. `.assetsignore` excludes manuscripts, Worker source, tests, tools and development output from public assets. Never upload `.dev.vars`, credentials or local statistics databases. The public `/api/visitors` response uses `Cache-Control: no-store` so numbers cannot be frozen in the asset cache.

## Licenses

Figtree, Crimson Pro, and Noto Serif SC are self-hosted under the SIL Open Font License 1.1 (`assets/fonts/*/OFL.txt`). Social logos are bundled in `assets/icons/social.json` from Simple Icons (CC0 1.0), with WeChat Channels from Remix Icon (Apache 2.0) and Toutiao from ByteDance IconPark (Apache 2.0), via the Iconify collection. Source URLs are included for each logo; the corresponding licenses are in `assets/icons/LICENSE-*.txt`. Logos remain trademarks of their respective owners. The existing Bootstrap Icons license is retained in `assets/icons/LICENSE.txt`.
