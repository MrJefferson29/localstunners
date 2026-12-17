# Local Stunners recreation

React frontend with an Express server for production static files and a local proxy for the site's public WordPress REST API.

## Run locally

- `npm install`
- `npm run dev` for the Vite development server
- `npm run build` to create the production bundle
- `npm start` to serve the production bundle with Express (defaults to port 3000)

The original page imagery is stored locally in `public/images`. The site includes separate `/about/`, `/blog/`, and `/contact/` pages; post detail routes use their WordPress slugs.

The Express server exposes `/api/posts` and `/api/pages` as local endpoints backed by the public WordPress REST API. The Vite development server proxies these endpoints to the same API.

## Deploy to Vercel

The Express server handles rendered pages and API routes. Vite builds browser assets into `public/build` so Vercel can serve them from its CDN.

1. Import `MrJefferson29/localstunners` in Vercel.
2. Use the repository root as the Root Directory and select **Express** as the Framework Preset. `vercel.json` pins this setting so Vercel runs the Express app instead of treating the project as a static Vite site.
3. Set the Build Command to `npm run build`; leave the Output Directory unset.
4. Deploy, then check the homepage, an article route, `/api/posts`, and `/sitemap.xml`.

No environment variables are required. Vercel detects the root `server.js` Express app and serves the built assets from `public/build`.

## Search visibility and content

- Production requests receive route-specific HTML, page titles, descriptions, canonical URLs, Open Graph metadata, and JSON-LD before React loads. Article text and the blog archive are included in the initial response for crawlers and visitors without JavaScript.
- `/robots.txt` allows public pages and points crawlers to `/sitemap.xml`. The sitemap is generated from published WordPress posts and includes the main pages and blog archive pages.
- Search results (`?search=`) are marked `noindex,follow`; API routes are excluded from crawling.
- Keep the canonical domain in `server.js` aligned with the live site (`https://www.localstunners.org`).
- The page/topic map is: homepage for global cannabis law and travel information; blog for destination guides; article routes for destination-specific law and travel questions; About and Contact for genuine publisher information. These are intent themes, not search-volume estimates.
- Prioritise informational queries such as “cannabis laws in [destination]”, “is cannabis legal in [destination]?” and “travelling with medical cannabis to [destination]” only where current, sourced content can answer the question. Do not optimize for locating or purchasing controlled substances.
- Existing WordPress posts should be reviewed and revised against current official sources before being presented as current legal guidance; the app cannot verify or rewrite CMS facts automatically. Each destination guide should cite its relevant official law, health, border, or travel authority and show a verified review date.
- Add genuine author/editor information and destination-specific official citations only when supplied and verified. Do not add fabricated testimonials, ratings, addresses, contact details, or legal claims.
- External citations and outreach for reputable editorial links require owner review; this project does not automate link placement.

SEO checks intentionally do not install analytics, tracking, or Search Console integrations.
