import express from "express";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import marketplaceRouter from "./marketplace.js";
import { listPublicProducts } from "./marketplace.js";
import { productCategories } from "./product-categories.js";
import { countryFlag, countryOptions } from "./country-options.js";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));
app.use((request, response, next) => {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
const port = process.env.PORT || 3000;
const root = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(root, "public");
const buildDir = path.join(publicDir, "build");
const wordpressApi = "https://www.localstunners.org/wp-json/wp/v2";
const siteOrigin = "https://www.localstunners.org";
const seoCache = new Map();
let htmlTemplate;

const staticPages = {
  "/": {
    title: "Local Stunners Marketplace | Thoughtful Everyday Finds",
    description: "Browse independent listings for home, electronics, clothing, books and more. Contact sellers directly about products.",
  },
  "/about/": {
    title: "About Local Stunners | Cannabis Law & Travel Information",
    description: "Learn about Local Stunners, a UK-based publisher of destination-focused cannabis law and travel information.",
  },
  "/blog/": {
    title: "Cannabis Law & Travel Guides | Local Stunners Blog",
    description: "Browse destination-focused cannabis law and travel guides. Rules can change; confirm current requirements with official authorities.",
  },
  "/contact/": {
    title: "Contact Local Stunners | UK-Based Information Site",
    description: "Local Stunners is based in the United Kingdom. Contact information and the status of the site's contact form are shown here.",
  },
};

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  })[character]);
}

function decodeHtmlEntities(value = "") {
  const namedEntities = {
    amp: "&",
    apos: "'",
    gt: ">",
    hellip: "…",
    lt: "<",
    mdash: "—",
    nbsp: " ",
    ndash: "–",
    quot: "\"",
    rsquo: "’",
    lsquo: "‘",
    rdquo: "”",
    ldquo: "“",
  };
  const decodeCodePoint = (value) => {
    const codePoint = Number(value);
    return Number.isInteger(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff
      ? String.fromCodePoint(codePoint)
      : " ";
  };
  return value
    .replace(/&#(\d+);/g, (_match, number) => decodeCodePoint(number))
    .replace(/&#x([0-9a-f]+);/gi, (_match, number) => decodeCodePoint(Number.parseInt(number, 16)))
    .replace(/&([a-z]+);/gi, (match, entity) => namedEntities[entity.toLowerCase()] ?? match);
}

function textFromHtml(value = "") {
  return decodeHtmlEntities(
    String(value)
      .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
      .replace(/<br\b[^>]*\/?>/gi, "\n")
      .replace(/<\/(p|div|li|h[1-6]|blockquote|tr|section|article)>/gi, "\n")
      .replace(/<[^>]*>/g, " "),
  )
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/\n\s*/g, "\n")
    .trim();
}

function htmlParagraphs(value = "") {
  const marked = String(value)
    .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<h([2-6])\b[^>]*>/gi, (_match, level) => `\n@@H${level}@@`)
    .replace(/<\/h[2-6]>/gi, "\n")
    .replace(/<li\b[^>]*>/gi, "\n@@LI@@")
    .replace(/<\/li>/gi, "\n")
    .replace(/<br\b[^>]*\/?>/gi, "\n")
    .replace(/<\/(p|div|blockquote|section|article)>/gi, "\n");
  return textFromHtml(marked)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const heading = line.match(/^@@H([2-6])@@\s*(.*)$/);
      if (heading) return `<h${Math.min(Number(heading[1]), 3)}>${escapeHtml(heading[2])}</h${Math.min(Number(heading[1]), 3)}>`;
      if (line.startsWith("@@LI@@")) return `<p>• ${escapeHtml(line.slice(6).trim())}</p>`;
      return `<p>${escapeHtml(line)}</p>`;
    })
    .join("");
}

function postTitle(post) {
  return textFromHtml(post?.title?.rendered || "");
}

function postDescription(post) {
  const value = textFromHtml(post?.excerpt?.rendered || post?.content?.rendered || "");
  if (value.length <= 155) return value;
  const snippet = value.slice(0, 155);
  const lastSpace = snippet.lastIndexOf(" ");
  return `${snippet.slice(0, lastSpace > 100 ? lastSpace : 155).trimEnd()}…`;
}

async function fetchWordPressJson(resource, query) {
  const params = new URLSearchParams(query);
  params.set("_embed", "true");
  const cacheKey = `${resource}?${params}`;
  const now = Date.now();
  const cacheable = !params.has("search");
  if (cacheable) {
    for (const [key, value] of seoCache) {
      if (value.expiresAt <= now) seoCache.delete(key);
    }
    const cached = seoCache.get(cacheKey);
    if (cached && cached.expiresAt > now) return cached.promise;
    while (seoCache.size >= 200) seoCache.delete(seoCache.keys().next().value);
  }

  const promise = (async () => {
    const response = await fetch(`${wordpressApi}/${resource}?${params}`, {
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`WordPress API returned ${response.status} for ${resource}.`);
    return {
      data: await response.json(),
      totalPages: Number(response.headers.get("X-WP-TotalPages")) || 1,
      total: Number(response.headers.get("X-WP-Total")) || 0,
    };
  })();
  if (cacheable) seoCache.set(cacheKey, { promise, expiresAt: now + 60_000 });
  try {
    return await promise;
  } catch (error) {
    if (cacheable) seoCache.delete(cacheKey);
    throw error;
  }
}

function organizationSchema() {
  return {
    "@type": "Organization",
    "@id": `${siteOrigin}/#organization`,
    name: "Local Stunners",
    url: `${siteOrigin}/`,
    logo: `${siteOrigin}/images/logo.webp`,
    address: { "@type": "PostalAddress", addressCountry: "GB" },
  };
}

function pageStructuredData(title, description, canonical, pageType = "WebPage") {
  const breadcrumbs = [{ name: "Home", url: `${siteOrigin}/` }];
  if (canonical.includes("/about/")) breadcrumbs.push({ name: "About", url: `${siteOrigin}/about/` });
  if (canonical.includes("/contact/")) breadcrumbs.push({ name: "Contact", url: `${siteOrigin}/contact/` });
  if (canonical.includes("/blog/")) breadcrumbs.push({ name: "Blog", url: `${siteOrigin}/blog/` });
  if (breadcrumbs.length === 2 && pageType === "BlogPosting") {
    breadcrumbs.push({ name: title, url: canonical });
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationSchema(),
      {
        "@type": "WebSite",
        "@id": `${siteOrigin}/#website`,
        url: `${siteOrigin}/`,
        name: "Local Stunners",
        inLanguage: "en-GB",
        publisher: { "@id": `${siteOrigin}/#organization` },
      },
      {
        "@type": pageType,
        "@id": `${canonical}#webpage`,
        url: canonical,
        name: title,
        description,
        isPartOf: { "@id": `${siteOrigin}/#website` },
        inLanguage: "en-GB",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          item: item.url,
        })),
      },
    ],
  };
}

function articleStructuredData(post, canonical) {
  const datePublished = post.date_gmt ? `${post.date_gmt}Z` : post.date;
  const dateModified = post.modified_gmt ? `${post.modified_gmt}Z` : (post.modified || post.date);
  const postSchema = {
    "@type": "BlogPosting",
    "@id": `${canonical}#article`,
    headline: postTitle(post),
    description: postDescription(post),
    mainEntityOfPage: canonical,
    datePublished,
    dateModified,
    publisher: { "@id": `${siteOrigin}/#organization` },
    inLanguage: "en-GB",
  };
  const image = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
  if (image) postSchema.image = image;
  if (!Number.isFinite(Date.parse(datePublished))) delete postSchema.datePublished;
  if (!Number.isFinite(Date.parse(dateModified))) delete postSchema.dateModified;

  const graph = pageStructuredData(postTitle(post), postDescription(post), canonical, "WebPage")["@graph"];
  const breadcrumbs = graph.find((item) => item["@type"] === "BreadcrumbList");
  breadcrumbs.itemListElement.push(
    { "@type": "ListItem", position: 2, name: "Blog", item: `${siteOrigin}/blog/` },
    { "@type": "ListItem", position: 3, name: postTitle(post), item: canonical },
  );
  graph.push(postSchema);
  return { "@context": "https://schema.org", "@graph": graph };
}

function renderNavigation(storefront = false) {
  const utility = storefront
    ? `<div class="country-selector"><label for="country-select">Select your country</label><select id="country-select"><option value="">Choose a country</option>${countryOptions.map(({ code, name }) => `<option value="${code}">${countryFlag(code)} ${escapeHtml(name)}</option>`).join("")}</select></div>`
    : '<span>UK-based publisher · General information</span><a href="https://www.gov.uk/foreign-travel-advice" target="_blank" rel="noreferrer">UK FCDO travel advice <span aria-hidden="true">↗</span></a>';
  const searchLabel = storefront ? "Search products" : "Search travel guides";
  const searchPlaceholder = storefront ? "Search products" : "Search guides";
  const links = storefront
    ? '<a href="/">Home</a><a href="/marketplace/">Shop all</a><a href="/about/">About</a><a href="/blog/">Travel guides</a><a href="/contact/">Contact</a>'
    : '<a href="/">Home</a><a href="/blog/">Explore Guides</a><a href="/marketplace/">Marketplace</a><a href="/about/">About</a><a href="/blog/">Travel information</a><a href="/contact/">Contact</a>';
  return `<header class="site-header" id="top"><div class="header-utility">${utility}</div><div class="header-main"><a class="brand" href="/" aria-label="Global Cannabis Collective home"><span class="brand-wordmark" aria-label="Global Cannabis Collective"><span>Global</span><span>Cannabis Collective</span></span></a><nav class="primary-nav" aria-label="Primary navigation">${links}</nav><div class="header-actions"><form class="header-search" role="search"><label class="visually-hidden" for="site-search">${searchLabel}</label><input id="site-search" type="search" placeholder="${searchPlaceholder}"><button class="search-toggle" type="button" aria-label="Search"><span aria-hidden="true">⌕</span></button></form><button class="menu-toggle" type="button" aria-label="Open menu"><span></span><span></span><span></span></button></div></div></header>`;
}

function renderPostCards(posts) {
  return `<div class="posts-grid">${posts.map((post) => {
    const title = postTitle(post);
    const description = textFromHtml(post.excerpt?.rendered || "");
    const canonical = `/${encodeURIComponent(post.slug)}/`;
    const image = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
    return `<article class="post-card${image ? " has-image" : " no-image"}">${image ? `<a class="post-image" href="${canonical}"><img src="${escapeHtml(image)}" alt="${escapeHtml(title)}" loading="lazy"></a>` : ""}<div class="post-copy"><h2><a href="${canonical}">${escapeHtml(title)}</a></h2><p>${escapeHtml(description)}</p><a class="read-more" href="${canonical}">Read article</a></div></article>`;
  }).join("")}</div>`;
}

function renderMarketplaceCards(products) {
  const currency = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
  const quantityNumber = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });
  return `<div class="market-product-grid">${products.map((product) => {
    const url = `/marketplace/${encodeURIComponent(product.id)}/`;
    const image = product.images[0];
    const quantity = `${quantityNumber.format(product.quantity)} ${product.quantityUnit || "lb"}`;
    const description = product.description.length > 150
      ? `${product.description.slice(0, 147).trimEnd()}…`
      : product.description;
    return `<article class="market-product-card is-compact"><a href="${url}" class="market-product-image">${image ? `<img src="${escapeHtml(image.url)}" alt="${escapeHtml(product.name)}" loading="lazy">` : "<span>Photo coming soon</span>"}${product.quantity === 0 ? '<span class="market-sold-out">Unavailable</span>' : ""}</a><div class="market-product-copy"><div class="market-product-labels"><span class="market-category-label">${escapeHtml(product.category)}</span><span class="market-stock${product.quantity === 0 ? " is-unavailable" : ""}">${product.quantity > 0 ? `${escapeHtml(quantity)} available` : "Unavailable"}</span></div><h2><a href="${url}">${escapeHtml(product.name)}</a></h2><p class="market-price">${currency.format(product.price)}</p><p class="market-product-description">${escapeHtml(description)}</p><a class="market-text-link" href="${url}">View product <span aria-hidden="true">→</span></a></div></article>`;
  }).join("")}</div>`;
}

function renderProductCategories() {
  const symbols = ["⌂", "◇", "◌", "▤", "＋"];
  return `<div class="market-category-tiles" aria-label="Product categories">${productCategories.map((category, index) => `<a class="market-category-tile category-tone-${index}" href="/marketplace/?category=${encodeURIComponent(category)}"><span class="market-category-symbol" aria-hidden="true">${symbols[index]}</span><span class="market-category-name">${escapeHtml(category)}</span><span class="market-category-action">Explore <span aria-hidden="true">→</span></span></a>`).join("")}</div>`;
}

function serializeInitialPost(post, includeContent = false) {
  const embedded = post._embedded || {};
  const featuredMedia = embedded["wp:featuredmedia"]?.map((media) => ({
    source_url: media.source_url,
    media_details: media.media_details
      ? { width: media.media_details.width, height: media.media_details.height }
      : undefined,
  }));
  const terms = embedded["wp:term"]?.map((group) => group.map((term) => ({ name: term.name })));
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    date: post.date,
    modified: post.modified,
    ...(includeContent ? { content: post.content } : {}),
    _embedded: {
      ...(featuredMedia ? { "wp:featuredmedia": featuredMedia } : {}),
      ...(terms ? { "wp:term": terms } : {}),
    },
  };
}

function renderArticle(post) {
  const title = postTitle(post);
  const published = post.date_gmt || post.date;
  const updated = post.modified_gmt || post.modified || published;
  const publishedDate = published?.slice(0, 10) || "";
  const updatedDate = updated?.slice(0, 10) || "";
  return `${renderNavigation()}<main class="inner-page"><article class="article-detail"><h1>${escapeHtml(title)}</h1><p class="article-meta">Published <time datetime="${escapeHtml(published)}">${escapeHtml(publishedDate)}</time>${updated !== published ? ` / Updated <time datetime="${escapeHtml(updated)}">${escapeHtml(updatedDate)}</time>` : ""}</p><p class="article-disclaimer">This guide is general information, not legal advice. Laws and travel rules can change; check current official government guidance before making decisions or travelling. UK travellers can also check <a href="https://www.gov.uk/foreign-travel-advice">FCDO foreign travel advice</a>.</p><div class="article-body">${htmlParagraphs(post.content?.rendered || post.excerpt?.rendered || "")}</div><a class="article-back-link" href="/blog/">Back to Blog</a></article></main>`;
}

function renderPageContent(pathname, data) {
  if (pathname === "/") {
    const products = data.error
      ? `<p class="market-state market-error" role="alert">${escapeHtml(data.error)}</p>`
      : data.products.length
        ? renderMarketplaceCards(data.products)
        : '<div class="market-empty"><h3>The shelves are waiting.</h3><p>Check back soon for new listings.</p></div>';
    return `${renderNavigation(true)}<main class="home-shell"><section class="home-banner" aria-labelledby="hero-title"><div class="home-banner-copy"><p class="eyebrow">Thoughtful finds from independent sellers</p><h1 id="hero-title">Good things, found here.</h1><p>Browse practical everyday goods, discover new favourites, and ask sellers directly for more details.</p><a href="/marketplace/" class="banner-link">Explore all products <span aria-hidden="true">→</span></a></div></section><section class="market-catalog home-market-catalog"><div class="market-category-heading"><div><p class="market-eyebrow">Find something you’ll love</p><h2>Shop by category</h2></div><a class="market-text-link" href="/marketplace/">Browse all products <span aria-hidden="true">→</span></a></div>${renderProductCategories()}<div class="market-home-products-heading"><div><p class="market-eyebrow">The latest finds</p><h2>Featured products</h2></div></div>${products}<a class="market-button home-market-link" href="/marketplace/">Browse the marketplace <span aria-hidden="true">→</span></a></section><section class="home-guide-note"><p>Looking for travel information?</p><a href="/blog/">Explore our destination guides <span aria-hidden="true">→</span></a></section></main>`;
  }
  if (pathname === "/about/") {
    return `${renderNavigation()}<main class="inner-page"><section class="about-story-page"><div class="about-story-copy"><p class="eyebrow">Our Story</p><h1>Destination Information on Cannabis Laws and Travel</h1><p>LocalStunners.org is based in the United Kingdom and publishes destination-focused information about cannabis laws and travel. Regulations differ between countries and can change, so readers should verify current requirements with official authorities before making decisions.</p></div></section><section class="about-mission"><div class="about-mission-copy"><h2>Our Mission</h2><p>Our aim is to make information about cannabis laws and travel easier to understand. Use these guides as a starting point and consult current official sources for the rules that apply to you.</p></div></section></main>`;
  }
  if (pathname === "/blog/") {
    return `${renderNavigation()}<main class="inner-page"><section class="archive-heading"><p class="eyebrow">Local Stunners</p><h1>Blog</h1><p class="archive-description">Destination-focused guides to cannabis laws and travel. Regulations can change; confirm current rules with official authorities before travelling.</p></section><section class="posts-section inner-posts">${renderPostCards(data.posts)}</section></main>`;
  }
  if (pathname === "/contact/") {
    return `${renderNavigation()}<main class="inner-page"><section class="inner-page-hero"><h1>Contact Local Stunners</h1><p>LocalStunners.org is based in the United Kingdom and publishes general information about cannabis law and travel.</p></section><section class="contact-main"><div><h2>Our Location</h2><p>LocalStunners.org is based in the United Kingdom.</p></div><div class="contact-form"><h2>Contact information</h2><p>No contact inbox has been provided for this site. This page does not collect or store messages.</p></div></section></main>`;
  }
  if (data.post) return renderArticle(data.post);
  return `<main><h1>Page not found</h1><p>The page you requested could not be found.</p><p><a href="/">Return to the homepage</a></p></main>`;
}

function renderHtmlDocument(template, { title, description, canonical, robots, schema, image, content, initialData }) {
  if (!template.includes('<div id="root"></div>')) {
    throw new Error("The built HTML template is missing the React root element.");
  }
  const safeSchema = JSON.stringify(schema).replace(/</g, "\\u003c");
  const initialContentScript = initialData
    ? `<script>window.__INITIAL_CONTENT__=${JSON.stringify(initialData).replace(/</g, "\\u003c")};</script>`
    : "";
  const head = [
    `<link rel="canonical" href="${escapeHtml(canonical)}">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:type" content="${schema["@graph"]?.some((item) => item["@type"] === "BlogPosting") ? "article" : "website"}">`,
    `<meta property="og:url" content="${escapeHtml(canonical)}">`,
    `<meta property="og:image" content="${escapeHtml(image || `${siteOrigin}/images/logo.webp`)}">`,
    `<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}">`,
    initialContentScript,
    `<script id="structured-data" type="application/ld+json">${safeSchema}</script>`,
  ].join("");

  const document = template
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`)
    .replace(/<meta name="description"[^>]*>/i, `<meta name="description" content="${escapeHtml(description)}">`)
    .replace(/<meta name="robots"[^>]*>/i, `<meta name="robots" content="${escapeHtml(robots)}">`)
    .replace("</head>", `${head}</head>`)
    .replace('<div id="root"></div>', `<div id="root">${content}</div>`);
  return document;
}

async function renderSearchPage(request, response) {
  const originalPath = request.path;
  if (originalPath !== "/" && !originalPath.endsWith("/")) {
    response.redirect(308, `${originalPath}/${request.url.slice(originalPath.length)}`);
    return;
  }

  let pathname = originalPath || "/";
  if (pathname.startsWith("/marketplace")) {
    const metadata = {
      title: "Marketplace | Local Stunners",
      description: "Browse products and manage your marketplace listings.",
    };
    const canonical = `${siteOrigin}${pathname}`;
    const template = htmlTemplate ?? await readFile(path.join(buildDir, "index.html"), "utf8");
    htmlTemplate = template;
    response
      .set("Cache-Control", "no-store")
      .type("html")
      .send(renderHtmlDocument(template, {
        ...metadata,
        canonical,
        robots: "noindex,follow",
        schema: pageStructuredData(metadata.title, metadata.description, canonical),
        content: "",
      }));
    return;
  }

  const queryPage = Number.parseInt(request.query.page ?? "1", 10);
  const page = Number.isInteger(queryPage) && queryPage > 0 ? queryPage : 1;
  let contentData = {};
  let metadata = staticPages[pathname];
  let statusCode = 200;
  const hasSearch = Object.prototype.hasOwnProperty.call(request.query, "search")
    || Object.prototype.hasOwnProperty.call(request.query, "s");
  const search = typeof request.query.search === "string" ? request.query.search.trim().slice(0, 100) : "";

  if (pathname === "/blog/") {
    const query = { per_page: "10", page: String(page) };
    if (search) query.search = search;
    const result = await fetchWordPressJson("posts", query);
    contentData.posts = result.data;
    contentData.initialData = {
      url: `/api/posts?${new URLSearchParams(query)}`,
      posts: result.data.map((post) => serializeInitialPost(post)),
      totalPages: result.totalPages,
    };
    if (search) metadata = { ...metadata, title: `Search results | ${staticPages["/blog/"].title}` };
  } else if (pathname === "/") {
    try {
      contentData.products = await listPublicProducts({ limit: 8 });
    } catch (error) {
      console.error("Could not pre-render homepage products:", error.message);
      contentData.error = "Products are temporarily unavailable.";
    }
  } else if (!metadata) {
    const slug = pathname.slice(1, -1);
    if (!/^[a-z0-9-]+$/.test(slug)) {
      statusCode = 404;
    } else {
      const result = await fetchWordPressJson("posts", { slug, per_page: "1" });
      contentData.post = result.data[0];
      if (!contentData.post) statusCode = 404;
      else {
        metadata = {
          title: `${postTitle(contentData.post)} | Local Stunners`,
          description: postDescription(contentData.post),
        };
        contentData.initialData = {
          url: `/api/posts?${new URLSearchParams({ slug, per_page: "1" })}`,
          posts: [serializeInitialPost(contentData.post, true)],
          totalPages: result.totalPages,
        };
      }
    }
  }

  if (!metadata) {
    metadata = { title: "Page not found | Local Stunners", description: "The page you requested could not be found." };
  }

  const isArticle = Boolean(contentData.post);
  const canonicalPath = pathname === "/"
    ? "/"
    : pathname === "/blog/" && page > 1 && !hasSearch
      ? `/blog/?page=${page}`
      : `${pathname}`;
  const canonical = `${siteOrigin}${canonicalPath}`;
  const robots = statusCode === 404 || hasSearch
    ? "noindex,follow"
    : "index,follow";
  const schema = isArticle
    ? articleStructuredData(contentData.post, canonical)
    : pageStructuredData(metadata.title, metadata.description, canonical);
  const image = contentData.post?._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
  const template = htmlTemplate ?? await readFile(path.join(buildDir, "index.html"), "utf8");
  htmlTemplate = template;
  const cacheControl = contentData.error || statusCode === 404 ? "no-store" : "public, max-age=60";
  response.status(statusCode).set("Cache-Control", cacheControl).type("html").send(
    renderHtmlDocument(template, {
      ...metadata,
      canonical,
      robots,
      schema,
      image,
      initialData: contentData.initialData,
      content: renderPageContent(pathname, contentData),
    }),
  );
}

async function proxyWordPressResource(request, response, resource) {
  const allowedSlugs = resource === "pages" ? new Set(["about", "contact"]) : null;
  const slug = request.query.slug;
  if (allowedSlugs && slug && !allowedSlugs.has(slug)) {
    response.status(404).json({ error: "Page not found." });
    return;
  }
  if (slug && !/^[a-z0-9-]+$/.test(slug)) {
    response.status(400).json({ error: "Invalid slug." });
    return;
  }

  const query = new URLSearchParams();
  query.set("_embed", "true");
  if (slug) query.set("slug", slug);
  if (resource === "posts") {
    const page = Number.parseInt(request.query.page ?? "1", 10);
    const perPage = Number.parseInt(request.query.per_page ?? "10", 10);
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(perPage) || perPage < 1 || perPage > 100) {
      response.status(400).json({ error: "Invalid pagination values." });
      return;
    }
    query.set("page", String(page));
    query.set("per_page", String(perPage));
    if (request.query.search) query.set("search", String(request.query.search).slice(0, 100));
  }

  const upstream = await fetch(`${wordpressApi}/${resource}?${query}`, {
    signal: AbortSignal.timeout(15000),
  });
  if (upstream.status === 404) {
    response.status(404).json({ error: "Content not found." });
    return;
  }
  if (!upstream.ok) {
    throw new Error(`WordPress API returned ${upstream.status} for ${resource}.`);
  }

  response.set("Cache-Control", "public, max-age=60");
  for (const header of ["X-WP-Total", "X-WP-TotalPages"]) {
    const value = upstream.headers.get(header);
    if (value) response.set(header, value);
  }
  response.type("application/json").send(await upstream.text());
}

app.get("/api/posts", (request, response, next) => {
  proxyWordPressResource(request, response, "posts").catch(next);
});

app.get("/api/pages", (request, response, next) => {
  proxyWordPressResource(request, response, "pages").catch(next);
});
app.use("/api/marketplace", marketplaceRouter);

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/sitemap.xml", async (_request, response, next) => {
  try {
    const result = await fetchWordPressJson("posts", { per_page: "100", page: "1" });
    if (result.total > 49_990) {
      throw new Error("The number of published posts exceeds the supported sitemap limit.");
    }
    const allPosts = [...result.data];
    for (let page = 2; page <= result.totalPages; page += 1) {
      const nextPage = await fetchWordPressJson("posts", { per_page: "100", page: String(page) });
      allPosts.push(...nextPage.data);
    }

    const urls = [
      `${siteOrigin}/`,
      `${siteOrigin}/about/`,
      `${siteOrigin}/blog/`,
      `${siteOrigin}/contact/`,
    ];
    const archivePages = Math.ceil(result.total / 10);
    for (let page = 2; page <= archivePages; page += 1) {
      urls.push(`${siteOrigin}/blog/?page=${page}`);
    }

    const entries = [
      ...urls.map((url) => `<url><loc>${escapeHtml(url)}</loc></url>`),
      ...allPosts.map((post) => {
        const url = `${siteOrigin}/${encodeURIComponent(post.slug)}/`;
        const modified = post.modified_gmt || post.modified;
        const timestamp = modified ? `${modified}${post.modified_gmt && !modified.endsWith("Z") ? "Z" : ""}` : "";
        const lastmod = timestamp && Number.isFinite(Date.parse(timestamp))
          ? `<lastmod>${new Date(timestamp).toISOString()}</lastmod>`
          : "";
        return `<url><loc>${escapeHtml(url)}</loc>${lastmod}</url>`;
      }),
    ];
    response
      .set("Cache-Control", "public, max-age=3600")
      .type("application/xml")
      .send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join("")}</urlset>`);
  } catch (error) {
    next(error);
  }
});

app.use("/api", (_request, response) => {
  response.status(404).json({ error: "API route not found." });
});
app.get("/index.html", (_request, response) => {
  response.redirect(301, "/");
});
app.get(/^\/marketplace(?:\/|$)/, (request, response, next) => {
  renderSearchPage(request, response).catch(next);
});
app.get("/", (request, response, next) => {
  renderSearchPage(request, response).catch(next);
});
app.use(express.static(publicDir, {
  maxAge: "1d",
  setHeaders(response, filePath) {
    if (filePath.includes(`${path.sep}assets${path.sep}`)) {
      response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    }
  },
}));
app.get(/.*/, (request, response, next) => {
  renderSearchPage(request, response).catch(next);
});

app.use((error, _request, response, _next) => {
  if (error?.type === "entity.parse.failed") {
    response.status(400).json({ error: "Request body must contain valid JSON." });
    return;
  }
  if (error?.type === "entity.too.large") {
    response.status(413).json({ error: "Request body is too large." });
    return;
  }
  console.error("API request failed:", error.message);
  response.status(502).json({ error: "The content service is temporarily unavailable." });
});

app.listen(port, () => {
  console.log(`Local Stunners is listening on port ${port}`);
});
