# CBD Vapes & Hemp-Derived Products Shop

React frontend with an Express server for production static files and a local proxy for the site's public WordPress REST API.

## Run locally

- `npm install`
- Copy `.env.example` to `.env` and set the marketplace service credentials (see below).
- `npm run dev` to run the Express API and Vite frontend together
- `npm run build` to create the production bundle
- `npm start` to serve the production bundle with Express (defaults to port 3000)

The original page imagery is stored locally in `public/images`. The site includes separate `/about/`, `/blog/`, and `/contact/` pages; post detail routes use their WordPress slugs.

The Express server exposes `/api/posts` and `/api/pages` as local endpoints backed by the public WordPress REST API. The Vite development server proxies these endpoints to the same API.

## Marketplace backend

The `/marketplace/` area and homepage product section support general, non-controlled merchandise listings, email/password accounts, up to four product images, product categories, and seller enquiries via Telegram. Product enquiries open a prefilled message to the configured Telegram account; the site does not collect payment or offer checkout. Existing travel guides and their WordPress routes remain available.

Products created before category and quantity-unit fields were introduced are not included in the public catalogue; create a new listing with a supported general-merchandise category and unit to publish it.

Configure these environment variables for local development and in the deployment platform:

- `MONGODB_URI`: MongoDB connection string (for example, a MongoDB Atlas database URI).
- `JWT_SECRET`: a private random secret of at least 32 characters used to sign seven-day, HTTP-only session cookies.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Cloudinary credentials for product image uploads.
- `PORT`: optional Express port; defaults to `3000`.
- `NODE_ENV`: set to `production` in deployment so session cookies are marked secure.

Create a MongoDB database and a Cloudinary account, then copy `.env.example` to `.env` and fill in the values. Never commit `.env` or paste secret values into source files. Seller accounts are created from `/marketplace/login/`; registration is open, and each signed-in account can manage only its own listings. Visitors can browse products without an account. Uploads accept JPEG, PNG, and WebP files up to 5 MB each.

For Vercel, add the MongoDB, JWT, Cloudinary, and marketplace contact values under Project Settings → Environment Variables, then redeploy. The Express function serves the React bundle and `/api/marketplace/*` endpoints; no separate Vite output directory is needed. The marketplace endpoints return a configuration error until their required credentials are set.

## Deploy to Vercel

The Express server handles rendered pages and API routes. Vite builds browser assets into `public/build` so Vercel can serve them from its CDN.

1. Import `MrJefferson29/localstunners` in Vercel.
2. Use the repository root as the Root Directory and select **Express** as the Framework Preset. `vercel.json` pins this setting so Vercel runs the Express app instead of treating the project as a static Vite site.
3. Set the Build Command to `npm run build`; leave the Output Directory unset.
4. Deploy, then check the homepage, an article route, `/api/posts`, and `/sitemap.xml`.

No environment variables are required. Vercel detects the root `server.js` Express app and serves the built assets from `public/build`.

## Search visibility and content

- Production requests receive route-specific HTML, page titles, descriptions, canonical URLs, Open Graph/Twitter metadata, and JSON-LD before React loads. Blog article text, marketplace listings, and product detail content are included in the initial response for crawlers and visitors without JavaScript.
- Public product details and published WordPress articles are indexable. Seller login/manage pages, filtered marketplace/search pages, and API routes are excluded from indexing.
- `/robots.txt` allows public pages and points crawlers to `/sitemap.xml`. The sitemap is generated from published WordPress posts, public marketplace products, the main pages, and blog archive pages.
- Keep the public brand in page titles and structured data aligned with **CBD Vapes & Hemp-Derived Products Shop**, and keep the canonical domain in `server.js` aligned with the verified live domain (`https://www.localstunners.org`).
- The page/topic map is: homepage for global cannabis law and travel information; blog for destination guides; article routes for destination-specific law and travel questions; About and Contact for genuine publisher information. These are intent themes, not search-volume estimates.
- Prioritise informational queries such as “cannabis laws in [destination]”, “is cannabis legal in [destination]?” and “travelling with medical cannabis to [destination]” only where current, sourced content can answer the question. Do not optimize for locating or purchasing controlled substances.
- Existing WordPress posts should be reviewed and revised against current official sources before being presented as current legal guidance; the app cannot verify or rewrite CMS facts automatically. Each destination guide should cite its relevant official law, health, border, or travel authority and show a verified review date.
- Add genuine author/editor information and destination-specific official citations only when supplied and verified. Do not add fabricated testimonials, ratings, addresses, contact details, or legal claims.
- External citations and outreach for reputable editorial links require owner review; this project does not automate link placement.

SEO checks intentionally do not install analytics, tracking, or Search Console integrations.
