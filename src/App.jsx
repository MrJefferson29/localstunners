import { lazy, Suspense, useEffect, useState } from "react";
import HomeProducts from "./HomeProducts.jsx";
import { countryFlag, countryOptions } from "../country-options.js";
import { productCategories } from "../product-categories.js";

const Marketplace = lazy(() => import("./Marketplace.jsx"));

const localImages = {
  "buying-weed-in-marseille-france": "marseille.jpg",
  "get-weed-in-munich-germany": "munich.jpg",
  "get-weed-in-salzburg-austria": "salzburg.jpg",
  "get-weed-in-graz-austria": "graz.jpeg",
  "weed-in-vienna-austria": "vienna.jpeg",
  "buy-quality-weed-in-prague-czech-republic": "prague.webp",
  "weed-in-ostrava-czech-republic": "ostrava.jpeg",
  "find-weed-in-zagreb-croatia": "zagreb.webp",
  "weed-in-nicosia-cyprus": "nicosia.jpg",
  "buy-weed-in-lyon-france": "lyon.jpeg",
  "buy-weed-in-paris-france": "paris.jpg",
  "get-cannabis-in-budapest-hungary": "budapest.jpeg",
  "weed-in-palermo-italy": "palermo.jpg",
  "get-marijuana-in-berlin-germany": "berlin.webp",
  "weed-in-cologne-koln": "cologne.jpeg",
};

const navigation = [
  { label: "Home", href: "/" },
  { label: "Explore Guides", href: "/blog/" },
  { label: "Marketplace", href: "/marketplace/" },
  { label: "About", href: "/about/" },
  { label: "Travel information", href: "/blog/" },
  { label: "Contact", href: "/contact/" },
];

const imageHeights = {
  "marseille.jpg": 169,
  "munich.jpg": 200,
  "salzburg.jpg": 186,
  "graz.jpeg": 225,
  "vienna.jpeg": 193,
  "prague.webp": 190,
  "ostrava.jpeg": 169,
  "zagreb.webp": 200,
  "nicosia.jpg": 181,
  "lyon.jpeg": 173,
  "paris.jpg": 200,
  "budapest.jpeg": 173,
  "palermo.jpg": 173,
  "berlin.webp": 151,
  "cologne.jpeg": 173,
};

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 5 5" />
    </svg>
  );
}

function CountrySelector() {
  const [country, setCountry] = useState(() => {
    try {
      const savedCountry = window.localStorage.getItem("global-country-selection") || "";
      return countryOptions.some(({ code }) => code === savedCountry) ? savedCountry : "";
    } catch (error) {
      console.warn("Could not read the saved country selection.", error);
      return "";
    }
  });

  function handleChange(event) {
    const selectedCountry = event.target.value;
    setCountry(selectedCountry);
    try {
      window.localStorage.setItem("global-country-selection", selectedCountry);
    } catch (error) {
      console.warn("Could not save the country selection.", error);
      // The selection remains active for this page when storage is unavailable.
    }
  }

  return (
    <div className="country-selector">
      <label htmlFor="country-select">Select your country</label>
      <select id="country-select" value={country} onChange={handleChange}>
        <option value="">Choose a country</option>
        {countryOptions.map(({ code, name }) => (
          <option key={code} value={code}>{countryFlag(code)} {name}</option>
        ))}
      </select>
    </div>
  );
}

function Header({ onSearch = () => {}, pageHeader = false, overlay = false, storefront = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get("search") || "");
  const items = storefront
    ? [
      { label: "Home", href: "/" },
      { label: "Shop all", href: "/marketplace/" },
      { label: "About", href: "/about/" },
      { label: "Travel guides", href: "/blog/" },
      { label: "Contact", href: "/contact/" },
    ]
    : navigation;

  return (
    <header className={`site-header${pageHeader ? " inner-page-header" : ""}${overlay ? " overlay-page-header" : ""}`} id="top">
      <div className="header-utility">
        {storefront
          ? <CountrySelector />
          : <>
            <span>UK-based publisher · General information</span>
            <a href="https://www.gov.uk/foreign-travel-advice" target="_blank" rel="noreferrer">
            UK FCDO travel advice <span aria-hidden="true">↗</span>
            </a>
          </>}
      </div>
      <div className="header-main">
        <a className="brand" href="/" aria-label="CBD Vapes & Hemp-Derived Products Shop home">
          <span className="brand-wordmark" aria-label="CBD Vapes & Hemp-Derived Products Shop">
            <span>CBD Vapes &</span>
            <span>Hemp-Derived Products Shop</span>
          </span>
        </a>
        <nav className={menuOpen ? "primary-nav is-open" : "primary-nav"} aria-label="Primary navigation">
          {items.map((item) => (
            <a key={item.label} href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <form
            className={`header-search${searchOpen ? " is-open" : ""}`}
            role="search"
            onSubmit={(event) => event.preventDefault()}
          >
            <label className="visually-hidden" htmlFor="site-search">{storefront ? "Search products" : "Search travel guides"}</label>
            <input
              id="site-search"
              type="search"
              placeholder={storefront ? "Search products" : "Search guides"}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                onSearch(event.target.value);
              }}
            />
            <button
              className="search-toggle"
              type="button"
              aria-label={searchOpen ? "Close search" : "Open search"}
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((open) => !open)}
            >
              <SearchIcon />
            </button>
          </form>
          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}

function HomeHero() {
  return (
    <section className="home-banner" aria-labelledby="hero-title">
      <div className="home-banner-copy">
        <p className="eyebrow">Thoughtful finds for your needs</p>
        <h1 id="hero-title">PREMIUM CANNABIS, RESPONSIBLY SOURCED.</h1>
        <p>Discover Products Tailored To Your Region.</p>
        <a href="/marketplace/" className="banner-link">Explore all products <span aria-hidden="true">→</span></a>
      </div>
    </section>
  );
}

const guideCategories = [
  { title: "Laws & regulations", description: "Understand how rules differ by destination.", image: "featured-paris.jpg", search: "laws" },
  { title: "Travel & borders", description: "Research travel rules and border guidance.", image: "featured-munich.jpg", search: "travel" },
  { title: "Medical policies", description: "Explore general information on medical frameworks.", image: "featured-adelaide.jpeg", search: "medical" },
  { title: "City guides", description: "Browse destination-focused articles and updates.", image: "graz.jpeg", search: "cannabis" },
];

function GuideCategories() {
  return (
    <section className="guide-categories" aria-labelledby="categories-title">
      <div className="section-heading">
        <p className="eyebrow">Explore the library</p>
        <h2 id="categories-title">Browse by topic</h2>
      </div>
      <div className="guide-category-grid">
        {guideCategories.map((category) => (
          <a
            className="guide-category"
            href={`/blog/?search=${encodeURIComponent(category.search)}`}
            key={category.title}
          >
            <img src={`/images/${category.image}`} alt="" loading="lazy" />
            <span className="guide-category-copy">
              <strong>{category.title}</strong>
              <span>{category.description}</span>
              <span className="guide-category-link">View guides <span aria-hidden="true">→</span></span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

function GuideSidebar() {
  return (
    <aside className="guide-sidebar" aria-label="Guide information">
      <div className="sidebar-block">
        <h2>Explore guides</h2>
        <a href="/blog/">All destination guides</a>
        <a href="/blog/?search=France">France</a>
        <a href="/blog/?search=Germany">Germany</a>
        <a href="/blog/?search=travel">Travel considerations</a>
      </div>
      <div className="sidebar-note">
        <p className="eyebrow">Before you go</p>
        <h2>Check official sources</h2>
        <p>Rules can change and this site is general information, not legal advice.</p>
        <a href="https://www.gov.uk/foreign-travel-advice" target="_blank" rel="noreferrer">
          UK FCDO travel advice <span aria-hidden="true">↗</span>
        </a>
      </div>
    </aside>
  );
}

function Posts({ searchTerm }) {
  const query = new URLSearchParams({ per_page: "6", page: "1" });
  if (searchTerm.trim()) query.set("search", searchTerm.trim());
  const { loading, posts: latestPosts, error } = useWordPressPosts(`/api/posts?${query}`);

  return (
    <section className="posts-section home-posts" id="posts">
      <div className="posts-section-intro">
        <h2>{searchTerm ? "Search results" : "Latest destination guides"}</h2>
        <p>Browse recent articles, then verify current rules with the relevant official authorities.</p>
      </div>
      {loading && <p className="content-status" role="status">Loading guides…</p>}
      {error && <p className="content-status content-error" role="alert">{error}</p>}
      {!loading && !error && latestPosts.length === 0 && (
        <p className="no-results">No guides matched your search.</p>
      )}
      {!loading && !error && latestPosts.length > 0 && (
        <div className="posts-grid">
          {latestPosts.map((post) => <WordPressPostCard key={post.id} post={post} />)}
        </div>
      )}
      {!searchTerm && <a className="button button-more" href="/blog/">View all travel guides</a>}
    </section>
  );
}

const editorialPrinciples = [
  {
    title: "Check the destination",
    description: "Cannabis rules vary by country and locality. A guide for one destination may not apply to another.",
  },
  {
    title: "Verify current rules",
    description: "Use official government and border-authority guidance to confirm the rules before travelling.",
  },
  {
    title: "Information, not legal advice",
    description: "This site is for general information. It is not a substitute for current official guidance or legal advice.",
  },
];

function EditorialPrinciples() {
  return (
    <section className="editorial-principles" id="reader-guidance">
      <div className="editorial-inner">
        <p className="eyebrow">A note for readers</p>
        <h2>Using our cannabis travel guides</h2>
        <div className="editorial-grid">
          {editorialPrinciples.map((principle) => (
            <article className="editorial-card" key={principle.title}>
              <h3>{principle.title}</h3>
              <p>{principle.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer({ storefront = false }) {
  return (
    <footer className="site-footer" id="footer">
      <div className="footer-main">
        <div className="footer-brand">
          <a className="footer-wordmark" href="/" aria-label="CBD Vapes & Hemp-Derived Products Shop home">
            <span>CBD Vapes &</span>
            <span>Hemp-Derived Products Shop</span>
          </a>
          <p>{storefront ? "Thoughtful finds from independent sellers, all in one place." : "Destination-focused travel information and practical reader guidance."}</p>
        </div>
        <div>
          <h2>Explore</h2>
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/marketplace/">{storefront ? "Shop all" : "Marketplace"}</a></li>
            <li><a href="/about/">About</a></li>
            <li><a href="/blog/">Travel guides</a></li>
            <li><a href="/contact/">Contact</a></li>
          </ul>
        </div>
        <div>
          <h2>{storefront ? "Shop categories" : "Explore"}</h2>
          <ul>
            {storefront ? (
              productCategories.map((category) => (
                <li key={category}><a href={`/marketplace/?category=${encodeURIComponent(category)}`}>{category}</a></li>
              ))
            ) : (
              <>
                <li><a href="/blog/">Latest travel guides</a></li>
                <li><a href="/about/">About CBD Vapes & Hemp-Derived Products Shop</a></li>
              </>
            )}
          </ul>
        </div>
        <div>
          <h2>{storefront ? "Selling & enquiries" : "Official guidance"}</h2>
          <ul>
            {storefront ? (
              <>
                <li><a href="/marketplace/">Browse all products</a></li>
                <li><a href="/contact/">Contact information</a></li>
              </>
            ) : (
              <>
                <li>
                  <a href="https://www.gov.uk/foreign-travel-advice" target="_blank" rel="noreferrer">
                    UK FCDO travel advice
                  </a>
                </li>
                <li><a href="/contact/">Site information</a></li>
              </>
            )}
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        {storefront
          ? `Copyright © ${new Date().getFullYear()} CBD Vapes & Hemp-Derived Products Shop. Product enquiries only; no online checkout.`
          : `Copyright © ${new Date().getFullYear()} CBD Vapes & Hemp-Derived Products Shop. General information only; laws can change.`}
      </div>
    </footer>
  );
}

function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => setVisible(window.scrollY > 300);
    window.addEventListener("scroll", updateVisibility, { passive: true });
    updateVisibility();
    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  if (!visible) return null;

  return (
    <button
      className="scroll-to-top"
      type="button"
      aria-label="Scroll to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m5 14 7-7 7 7M12 7v12" />
      </svg>
    </button>
  );
}

function useWordPressPosts(url) {
  const [result, setResult] = useState(() => {
    const initial = window.__INITIAL_CONTENT__;
    return initial?.url === url
      ? { loading: false, posts: initial.posts, totalPages: initial.totalPages, error: "" }
      : { loading: true, posts: [], totalPages: 0, error: "" };
  });

  useEffect(() => {
    const initial = window.__INITIAL_CONTENT__;
    if (initial?.url === url) {
      setResult({ loading: false, posts: initial.posts, totalPages: initial.totalPages, error: "" });
      return undefined;
    }

    const controller = new AbortController();
    setResult({ loading: true, posts: [], totalPages: 0, error: "" });

    fetch(url, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Content request failed (${response.status}).`);
        setResult({
          loading: false,
          posts: data,
          totalPages: Number(response.headers.get("X-WP-TotalPages")) || 1,
          error: "",
        });
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setResult({ loading: false, posts: [], totalPages: 0, error: error.message });
        }
      });

    return () => controller.abort();
  }, [url]);

  return result;
}

function stripHtml(value = "") {
  const parsed = new DOMParser().parseFromString(value, "text/html");
  return parsed.body.textContent?.trim() ?? "";
}

function safeWordPressHtml(value = "") {
  const parsed = new DOMParser().parseFromString(value, "text/html");
  const blockedTags = new Set(["EMBED", "FORM", "IFRAME", "OBJECT", "SCRIPT", "STYLE"]);
  const allowedTags = new Set([
    "A", "B", "BLOCKQUOTE", "BR", "CAPTION", "CODE", "DD", "DEL", "DIV", "DL", "DT", "EM",
    "FIGCAPTION", "FIGURE", "H2", "H3", "H4", "H5", "HR", "I", "IMG", "LI", "OL", "P",
    "PRE", "S", "SMALL", "SPAN", "STRONG", "SUB", "SUP", "TABLE", "TBODY", "TD", "TH",
    "THEAD", "TR", "U", "UL",
  ]);
  const allowedAttributes = new Set(["alt", "class", "colspan", "height", "href", "rel", "rowspan", "src", "target", "width"]);

  for (const element of [...parsed.body.querySelectorAll("*")]) {
    if (blockedTags.has(element.tagName)) {
      element.remove();
      continue;
    }
    if (!allowedTags.has(element.tagName)) {
      element.replaceWith(...element.childNodes);
      continue;
    }

    for (const attribute of [...element.attributes]) {
      if (!allowedAttributes.has(attribute.name.toLowerCase())) {
        element.removeAttribute(attribute.name);
      }
    }

    for (const name of ["href", "src"]) {
      const value = element.getAttribute(name);
      if (!value) continue;
      try {
        const url = new URL(value, "https://www.localstunners.org");
        const valid = name === "href"
          ? ["https:", "http:", "mailto:"].includes(url.protocol) || value.startsWith("#")
          : ["https:", "http:"].includes(url.protocol);
        if (!valid) element.removeAttribute(name);
        else if (
          name === "href" &&
          /^https?:\/\//i.test(value) &&
          ["localstunners.org", "www.localstunners.org"].includes(url.hostname)
        ) {
          element.setAttribute(name, `${url.pathname}${url.search}${url.hash}`);
        }
      } catch {
        element.removeAttribute(name);
      }
    }

    if (element.tagName === "A" && element.getAttribute("target") === "_blank") {
      element.setAttribute("rel", "noopener noreferrer");
    }
  }

  return parsed.body.innerHTML;
}

function pageUrl(page, searchTerm) {
  const query = new URLSearchParams();
  if (page > 1) query.set("page", String(page));
  if (searchTerm) query.set("search", searchTerm);
  const suffix = query.toString();
  return `/blog/${suffix ? `?${suffix}` : ""}`;
}

const siteOrigin = "https://www.localstunners.org";
const organizationSchema = {
  "@type": "Organization",
  "@id": `${siteOrigin}/#organization`,
  name: "CBD Vapes & Hemp-Derived Products Shop",
  url: `${siteOrigin}/`,
  address: {
    "@type": "PostalAddress",
    addressCountry: "GB",
  },
};

function updatePageMetadata({ title, description, pathname, robots = "index,follow", schema, image }) {
  document.title = title;

  const setMeta = (selector, attribute, key, content) => {
    let element = document.head.querySelector(selector);
    if (!element) {
      element = document.createElement("meta");
      element.setAttribute(attribute, key);
      document.head.append(element);
    }
    element.setAttribute("content", content);
  };

  setMeta('meta[name="description"]', "name", "description", description);
  setMeta('meta[name="robots"]', "name", "robots", robots);
  setMeta('meta[property="og:title"]', "property", "og:title", title);
  setMeta('meta[property="og:description"]', "property", "og:description", description);
  const isArticle = schema?.["@graph"]?.some((item) => item["@type"] === "BlogPosting");
  setMeta('meta[property="og:type"]', "property", "og:type", isArticle ? "article" : "website");
  setMeta('meta[property="og:url"]', "property", "og:url", new URL(pathname, siteOrigin).href);
  setMeta('meta[property="og:locale"]', "property", "og:locale", "en_GB");
  setMeta('meta[name="twitter:card"]', "name", "twitter:card", image ? "summary_large_image" : "summary");
  setMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
  setMeta('meta[name="twitter:description"]', "name", "twitter:description", description);
  if (image) setMeta('meta[property="og:image"]', "property", "og:image", image);

  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.append(canonical);
  }
  canonical.href = new URL(pathname, siteOrigin).href;

  let structuredData = document.getElementById("structured-data");
  if (!structuredData) {
    structuredData = document.createElement("script");
    structuredData.id = "structured-data";
    structuredData.type = "application/ld+json";
    document.head.append(structuredData);
  }
  structuredData.textContent = JSON.stringify(schema);
}

function pageSchema(title, description, pathname) {
  const url = new URL(pathname, siteOrigin).href;
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationSchema,
      {
        "@type": "WebSite",
        "@id": `${siteOrigin}/#website`,
        url: `${siteOrigin}/`,
        name: "CBD Vapes & Hemp-Derived Products Shop",
        inLanguage: "en-GB",
        publisher: { "@id": `${siteOrigin}/#organization` },
      },
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: title,
        description,
        isPartOf: { "@id": `${siteOrigin}/#website` },
        inLanguage: "en-GB",
      },
    ],
  };
}

function formatPostDate(dateValue) {
  if (!dateValue) return "";
  const date = new Date(`${String(dateValue).slice(0, 10)}T12:00:00Z`);
  return Number.isNaN(date.valueOf())
    ? ""
    : date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function metaDescription(value) {
  const text = stripHtml(value).replace(/\s+/g, " ").trim();
  if (text.length <= 155) return text;
  const snippet = text.slice(0, 155);
  const lastSpace = snippet.lastIndexOf(" ");
  return `${snippet.slice(0, lastSpace > 100 ? lastSpace : 155).trimEnd()}…`;
}

function WordPressPostCard({ post }) {
  const localImage = localImages[post.slug];
  const featuredImage = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
  const imageDetails = post._embedded?.["wp:featuredmedia"]?.[0]?.media_details;
  const category = post._embedded?.["wp:term"]?.[0]?.[0]?.name || "Blog";
  const date = formatPostDate(post.date);
  const excerpt = stripHtml(post.excerpt.rendered);
  const articleUrl = `/${post.slug}/`;

  return (
    <article className={`post-card${localImage || featuredImage ? " has-image" : " no-image"}`}>
      {(localImage || featuredImage) && (
        <a className="post-image" href={articleUrl}>
          <img
            src={localImage ? `/images/${localImage}` : featuredImage}
            alt={stripHtml(post.title.rendered)}
            width={localImage ? 300 : imageDetails?.width}
            height={localImage ? imageHeights[localImage] : imageDetails?.height}
            loading="lazy"
          />
        </a>
      )}
      <div className="post-copy">
        <a className="post-category" href="/blog/">{category}</a>
        <h2><a href={articleUrl}>{stripHtml(post.title.rendered)}</a></h2>
        <div className="post-meta">
          <time className="meta-item" dateTime={post.date}>{date}</time>
        </div>
        <div className="post-content">
          <p>{excerpt}</p>
          <a className="read-more" href={articleUrl}>Read More</a>
        </div>
      </div>
    </article>
  );
}

function BlogPage({ searchTerm }) {
  const urlParams = new URLSearchParams(window.location.search);
  const page = Math.max(1, Number.parseInt(urlParams.get("page") || "1", 10) || 1);
  const query = new URLSearchParams({ per_page: "10", page: String(page) });
  if (searchTerm) query.set("search", searchTerm);
  const requestUrl = `/api/posts?${query}`;
  const { loading, posts: pagePosts, totalPages, error } = useWordPressPosts(requestUrl);
  const visiblePages = Array.from({ length: Math.min(totalPages, 5) }, (_, index) => {
    const start = Math.max(1, Math.min(page - 2, totalPages - 4));
    return start + index;
  });

  return (
    <>
      <section className="archive-heading">
        <p className="eyebrow">CBD Vapes & Hemp-Derived Products Shop</p>
        <h1>Blog</h1>
        <p className="archive-description">
          Destination-focused guides to cannabis laws and travel. Regulations can change; confirm current rules
          with official authorities before travelling.
        </p>
      </section>
      <section className="posts-section inner-posts">
        {loading && <p className="content-status" role="status">Loading articles…</p>}
        {error && <p className="content-status content-error" role="alert">{error}</p>}
        {!loading && !error && pagePosts.length === 0 && (
          <p className="content-status">No articles matched your search.</p>
        )}
        {!loading && !error && pagePosts.length > 0 && (
          <div className="posts-grid">
            {pagePosts.map((post) => <WordPressPostCard key={post.id} post={post} />)}
          </div>
        )}
        {!loading && !error && totalPages > 1 && (
          <nav className="pagination" aria-label="Posts pages">
            {page > 1 && <a className="next" href={pageUrl(page - 1, searchTerm)}>« Previous</a>}
            {visiblePages.map((number) => (
              <a
                key={number}
                className={number === page ? "current" : ""}
                href={pageUrl(number, searchTerm)}
                aria-current={number === page ? "page" : undefined}
              >
                {number}
              </a>
            ))}
            {page < totalPages && <a className="next" href={pageUrl(page + 1, searchTerm)}>Next »</a>}
          </nav>
        )}
      </section>
    </>
  );
}

function ArticlePage({ slug }) {
  const requestUrl = `/api/posts?slug=${encodeURIComponent(slug)}&per_page=1`;
  const { loading, posts: matchingPosts, error } = useWordPressPosts(requestUrl);
  const post = matchingPosts[0];

  useEffect(() => {
    if (!post) {
      if (!loading) {
        const title = "Article not found | CBD Vapes & Hemp-Derived Products Shop";
        const description = "This article could not be found.";
        updatePageMetadata({
          title,
          description,
          pathname: `/${slug}/`,
          robots: "noindex,follow",
          schema: pageSchema(title, description, `/${slug}/`),
        });
      }
      return;
    }
    const title = `${stripHtml(post.title.rendered)} | CBD Vapes & Hemp-Derived Products Shop`;
    const description = metaDescription(post.excerpt.rendered || post.content.rendered);
    const canonicalPath = `/${post.slug}/`;
    const image = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
    const schema = {
      "@context": "https://schema.org",
      "@graph": [
        organizationSchema,
        {
          "@type": "BlogPosting",
          headline: stripHtml(post.title.rendered),
          description,
          mainEntityOfPage: new URL(canonicalPath, siteOrigin).href,
          datePublished: post.date,
          dateModified: post.modified || post.date,
          ...(image ? { image } : {}),
          publisher: { "@id": `${siteOrigin}/#organization` },
          inLanguage: "en-GB",
        },
      ],
    };
    updatePageMetadata({ title, description, pathname: canonicalPath, schema, image });
  }, [loading, post, slug]);

  if (loading) return <p className="content-status" role="status">Loading article…</p>;
  if (error) return <p className="content-status content-error" role="alert">{error}</p>;
  if (!post) return <p className="content-status">This article could not be found.</p>;

  const date = formatPostDate(post.date);
  const modifiedDate = formatPostDate(post.modified);

  return (
    <article className="article-detail">
      <h1>{stripHtml(post.title.rendered)}</h1>
      <p className="article-meta">
        Published <time dateTime={post.date}>{date}</time>
        {modifiedDate && post.modified !== post.date && (
          <> <span aria-hidden="true">/</span> Updated <time dateTime={post.modified}>{modifiedDate}</time></>
        )}
      </p>
      <p className="article-disclaimer">
        This guide is general information, not legal advice. Laws and travel rules can change; check current
        official government guidance before making decisions or travelling. UK travellers can also check
        {" "}<a href="https://www.gov.uk/foreign-travel-advice" target="_blank" rel="noreferrer">FCDO foreign travel advice</a>.
      </p>
      <div
        className="article-body"
        dangerouslySetInnerHTML={{ __html: safeWordPressHtml(post.content.rendered) }}
      />
      <a className="article-back-link" href="/blog/">← Back to Blog</a>
    </article>
  );
}

function AboutPage() {
  return (
    <>
      <section className="inner-page-hero about-hero" aria-label="About LocalStunners" />
      <section className="about-story-page">
        <div className="about-story-copy">
          <p className="eyebrow">Our Story</p>
          <h1>Destination Information on Cannabis Laws and Travel</h1>
          <p>
            LocalStunners.org is based in the United Kingdom and publishes destination-focused information
            about cannabis laws and travel. Regulations differ between countries and can change, so readers
            should verify current requirements with official authorities before making decisions.
          </p>
        </div>
        <img
          className="about-story-image"
          src="/images/about-story.jpg"
          alt="Travelers exploring a destination together"
          width="768"
          height="358"
        />
      </section>
      <section className="about-mission">
        <img
          src="/images/about-travel-tips.webp"
          alt="Travel guidance and cannabis law information"
          width="768"
          height="820"
          loading="lazy"
        />
        <div className="about-mission-copy">
          <p className="eyebrow">The Goal</p>
          <h2>Our Mission</h2>
          <p>
            Our aim is to make information about cannabis laws and travel easier to understand. Because rules
            vary by destination and may change, readers should use these guides as a starting point and consult
            current official sources for the rules that apply to them.
          </p>
          <p className="eyebrow">The Outlook</p>
          <h2>Our Vision</h2>
          <p>
            We aim to make destination-specific information accessible while encouraging readers to check
            current laws and official travel guidance.
          </p>
          <h2>Stay Informed</h2>
          <p>
            Whether you’re planning a trip or researching local cannabis laws, use these guides as a starting
            point and verify current requirements with the relevant official authorities.
          </p>
        </div>
      </section>
    </>
  );
}

function ContactPage() {
  return (
    <>
      <section className="inner-page-hero contact-hero">
        <div className="inner-hero-copy">
          <h1>Contact CBD Vapes & Hemp-Derived Products Shop</h1>
          <p>CBD Vapes & Hemp-Derived Products Shop is based in the United Kingdom.</p>
        </div>
      </section>
      <section className="contact-main">
        <div className="contact-location">
          <p className="eyebrow">Map</p>
          <h2>Our Location</h2>
          <p>CBD Vapes & Hemp-Derived Products Shop is based in the United Kingdom.</p>
          <a className="map-panel" href="https://maps.google.com/?q=United+Kingdom" target="_blank" rel="noreferrer">
            <span>United Kingdom</span>
            <strong>Open in Maps ↗</strong>
          </a>
        </div>
        <section className="contact-form" aria-labelledby="contact-form-title">
          <h2 id="contact-form-title">Contact information</h2>
          <p>Email us at <a href="mailto:cbdhempvapes@gmail.com">cbdhempvapes@gmail.com</a>.</p>
        </section>
      </section>
      <section className="contact-details">
        <article><span aria-hidden="true">⌖</span><h2>Based in the UK</h2><p>CBD Vapes & Hemp-Derived Products Shop is based in the United Kingdom.</p></article>
        <article><span aria-hidden="true">ℹ</span><h2>Informational site</h2><p>This website provides general information and is not a legal or professional advisory service.</p></article>
      </section>
      <section className="contact-cta">
        <h2>Explore cannabis law and travel guides</h2>
        <p>Browse destination information and confirm current rules with the relevant official authorities.</p>
        <a className="button button-green" href="/blog/">Browse the blog</a>
      </section>
    </>
  );
}

export default function App() {
  const [searchTerm, setSearchTerm] = useState(() => new URLSearchParams(window.location.search).get("search") || "");
  const pathname = window.location.pathname.replace(/\/+$/, "") || "/";
  const isHome = pathname === "/";
  const isAbout = pathname === "/about";
  const isBlog = pathname === "/blog";
  const isContact = pathname === "/contact";
  const slug = pathname.slice(1);

  useEffect(() => {
    const pageData = {
      "/": {
        title: "Shop Products Online | CBD Vapes & Hemp-Derived Products Shop",
        description: "Browse products from independent sellers, compare clear listing details, and contact sellers directly with questions.",
      },
      "/about": {
        title: "About CBD Vapes & Hemp-Derived Products Shop | Our Story",
        description: "Learn about CBD Vapes & Hemp-Derived Products Shop, our marketplace, and the information and services we provide.",
      },
      "/blog": {
        title: "Cannabis Law & Travel Guides | CBD Vapes & Hemp-Derived Products Shop",
        description: "Read destination-focused guides to cannabis laws and travel. Check current requirements with official authorities before travelling.",
      },
      "/contact": {
        title: "Contact CBD Vapes & Hemp-Derived Products Shop",
        description: "Contact CBD Vapes & Hemp-Derived Products Shop for questions about the site, marketplace listings, or published guides.",
      },
    };
    const data = pageData[pathname];
    if (!data) return;

    const params = new URLSearchParams(window.location.search);
    const pageNumber = Number.parseInt(params.get("page") || "1", 10);
    const canonicalPath = pathname === "/"
      ? "/"
      : `${pathname}/${pathname === "/blog" && pageNumber > 1 && !params.has("search") ? `?page=${pageNumber}` : ""}`;
    const noindex = params.has("search") || params.has("s");
    updatePageMetadata({
      ...data,
      pathname: canonicalPath,
      robots: noindex ? "noindex,follow" : "index,follow",
      schema: pageSchema(data.title, data.description, canonicalPath.split("?")[0]),
    });
  }, [pathname]);

  if (pathname.startsWith("/marketplace")) {
    return (
      <Suspense fallback={<p className="market-state" role="status">Loading marketplace…</p>}>
        <Marketplace pathname={pathname} />
      </Suspense>
    );
  }

  return (
    <>
      <Header pageHeader={!isHome} overlay={false} onSearch={setSearchTerm} storefront={isHome} />
      {isHome ? (
        <main className="home-shell">
          <HomeHero />
          <HomeProducts searchTerm={searchTerm} />
          <section className="home-guide-note">
            <p>Looking for travel information?</p>
            <a href="/blog/">Explore our destination guides <span aria-hidden="true">→</span></a>
          </section>
        </main>
      ) : (
        <>
          <main className="inner-page">
            {isAbout && <AboutPage />}
            {isBlog && <BlogPage searchTerm={searchTerm} />}
            {isContact && <ContactPage />}
            {!isAbout && !isBlog && !isContact && <ArticlePage slug={slug} />}
          </main>
        </>
      )}
      <Footer storefront={isHome} />
      <ScrollToTop />
    </>
  );
}
