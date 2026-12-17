import { useEffect, useState } from "react";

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
  { label: "About", href: "/about/" },
  { label: "Local Stunners Blog", href: "/blog/" },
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

function LeafIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.8 3.2C11.3 2.8 5.2 5.2 4.1 11c-.8 4.1 2.1 6.7 5.5 6.2 5.8-.9 9.2-6.5 11.2-14Z" />
      <path d="M3 21c3.4-5.7 7.3-9.2 13.2-12.8" />
    </svg>
  );
}

function Header({ onSearch = () => {}, pageHeader = false, overlay = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get("search") || "");

  return (
    <header className={`site-header${pageHeader ? " inner-page-header" : ""}${overlay ? " overlay-page-header" : ""}`} id="top">
      <a className="brand" href="/" aria-label="LocalStunners.org home">
        <img src="/images/logo.webp" alt="Local Stunners logo" />
      </a>
      <nav className={menuOpen ? "primary-nav is-open" : "primary-nav"} aria-label="Primary navigation">
        {navigation.map((item) => (
          <a key={item.label} href={item.href} onClick={() => setMenuOpen(false)}>
            {item.label}
          </a>
        ))}
      </nav>
      <div className="header-actions">
        <button
          className="search-toggle"
          type="button"
          aria-label={searchOpen ? "Close search" : "Open search"}
          aria-expanded={searchOpen}
          onClick={() => setSearchOpen((open) => !open)}
        >
          <SearchIcon />
        </button>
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
      {searchOpen && (
        <form className="search-panel" role="search" onSubmit={(event) => event.preventDefault()}>
          <label htmlFor="site-search">Search this site</label>
          <input
            id="site-search"
            type="search"
            placeholder="Search..."
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              onSearch(event.target.value);
            }}
            autoFocus
          />
          <button type="submit">Search</button>
        </form>
      )}
    </header>
  );
}

function Hero({ onSearch }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <Header onSearch={onSearch} />
      <div className="hero-content">
        <h1 id="hero-title">Cannabis Laws and Travel Guides for Destinations Worldwide</h1>
        <p>
          Explore destination-focused information about cannabis laws and travel regulations. Rules differ
          between places and can change, so confirm current requirements with official authorities before you travel.
        </p>
        <div className="hero-buttons">
          <a className="button button-green" href="/blog/">Browse travel guides</a>
          <a className="button button-outline" href="/about/">About Local Stunners</a>
        </div>
      </div>
    </section>
  );
}

function Introduction() {
  return (
    <section className="introduction section-wrap" id="about">
      <div className="intro-column intro-story">
        <p className="eyebrow">Promoting Responsible Awareness |</p>
        <h2>Global Guide to Cannabis Laws</h2>
        <p>
          Welcome to LocalStunners.org, a UK-based site with destination-focused information about cannabis
          laws, travel regulations, and responsible awareness. Rules vary around the world, so readers should
          check current official guidance for each destination.
        </p>
        <h3>Our Vision</h3>
        <p>
          We aim to make cannabis law and travel information easier to navigate for readers researching
          regulations in different countries and cities.
        </p>
      </div>
      <div className="intro-column intro-work">
        <h2>What We Do</h2>
        <p>
        <a href="#top">LocalStunners.org</a> publishes educational pages about cannabis-related laws,
        regulations, and travel considerations from around the world. Rules differ by destination; readers
        should check current official sources for the requirements that apply to them.
        </p>
        <p>Our content includes information on:</p>
        <ul>
          <li>Cannabis laws by country, state, and city</li>
          <li>Travel guidance for domestic and international travelers</li>
          <li>Airport and border regulations</li>
          <li>Medical and recreational cannabis policies</li>
          <li>Responsible cannabis education and safety information</li>
          <li>General information about legal updates and travel considerations</li>
        </ul>
      </div>
    </section>
  );
}

function Posts({ searchTerm }) {
  const query = new URLSearchParams({ per_page: "6", page: "1" });
  if (searchTerm.trim()) query.set("search", searchTerm.trim());
  const { loading, posts: latestPosts, error } = useWordPressPosts(`/api/posts?${query}`);

  return (
    <section className="posts-section" id="posts">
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

function FeaturedCities() {
  return (
    <section className="featured-cities" id="featured">
      <div className="featured-inner">
        <p className="eyebrow featured-eyebrow"><LeafIcon /> Top Featured Cities</p>
        <h2>
          Destination guides for cannabis law and travel information.
          <br />Featured Guides: Munich | Paris | Adelaide
        </h2>
        <div className="featured-grid">
          <a className="featured-side" href="/get-weed-in-munich-germany/">
            <img
              src="/images/featured-munich.jpg"
              alt="Travel guide to Munich, Germany"
              width="1024"
              height="683"
              loading="lazy"
            />
          </a>
          <a className="featured-center" href="/buy-weed-in-paris-france/">
            <span>Cannabis laws and travel in Paris, France</span>
          </a>
          <a className="featured-side" href="/buying-weed-in-adelaide-australia/">
            <img
              src="/images/featured-adelaide.jpeg"
              alt="Travel guide to Adelaide, Australia"
              width="540"
              height="312"
              loading="lazy"
            />
          </a>
        </div>
        <a className="button button-more" href="/blog/">
          View More <span aria-hidden="true">›</span>
        </a>
      </div>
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
    <section className="editorial-principles">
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

function Footer() {
  return (
    <footer className="site-footer" id="footer">
      <div className="footer-main">
        <div className="footer-brand">
          <a href="/"><img src="/images/footer-logo.png" alt="Local Stunners" loading="lazy" /></a>
          <p>Cannabis law and travel information for destinations worldwide.</p>
        </div>
        <div>
          <h2>Quick Links</h2>
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/about/">About</a></li>
            <li><a href="/blog/">Local Stunners Blog</a></li>
            <li><a href="/contact/">Contact</a></li>
          </ul>
        </div>
        <div>
          <h2>Explore</h2>
          <ul>
            <li><a href="/blog/">Latest travel guides</a></li>
            <li><a href="/about/">About Local Stunners</a></li>
          </ul>
        </div>
        <div>
          <h2>Official guidance</h2>
          <ul>
            <li>
              <a href="https://www.gov.uk/foreign-travel-advice" target="_blank" rel="noreferrer">
                UK FCDO travel advice
              </a>
            </li>
            <li><a href="/contact/">Site information</a></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        Copyright © {new Date().getFullYear()} Local Stunners. General information only; laws can change.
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
  name: "Local Stunners",
  url: `${siteOrigin}/`,
  logo: `${siteOrigin}/images/logo.webp`,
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
        name: "Local Stunners",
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
        <p className="eyebrow">Local Stunners</p>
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
        const title = "Article not found | Local Stunners";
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
    const title = `${stripHtml(post.title.rendered)} | Local Stunners`;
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
          <h1>Contact Local Stunners</h1>
          <p>LocalStunners.org is based in the United Kingdom and publishes general information about cannabis law and travel.</p>
        </div>
      </section>
      <section className="contact-main">
        <div className="contact-location">
          <p className="eyebrow">Map</p>
          <h2>Our Location</h2>
          <p>LocalStunners.org is based in the United Kingdom.</p>
          <a className="map-panel" href="https://maps.google.com/?q=United+Kingdom" target="_blank" rel="noreferrer">
            <span>United Kingdom</span>
            <strong>Open in Maps ↗</strong>
          </a>
        </div>
        <section className="contact-form" aria-labelledby="contact-form-title">
          <h2 id="contact-form-title">Contact information</h2>
          <p>
            No contact inbox has been provided for this site. To protect your privacy, this page does not collect
            or store messages.
          </p>
        </section>
      </section>
      <section className="contact-details">
        <article><span aria-hidden="true">⌖</span><h2>Based in the UK</h2><p>LocalStunners.org is based in the United Kingdom.</p></article>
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
        title: "Cannabis Laws & Travel Guides Worldwide | Local Stunners",
        description: "Explore destination-focused information about cannabis laws and travel regulations. Check current official guidance before you travel.",
      },
      "/about": {
        title: "About Local Stunners | Cannabis Law & Travel Information",
        description: "Learn about Local Stunners, a UK-based publisher of destination-focused cannabis law and travel information.",
      },
      "/blog": {
        title: "Cannabis Law & Travel Guides | Local Stunners Blog",
        description: "Browse destination-focused cannabis law and travel guides. Rules can change; confirm current requirements with official authorities.",
      },
      "/contact": {
        title: "Contact Local Stunners | UK-Based Information Site",
        description: "Local Stunners is based in the United Kingdom. Contact form availability and current contact details are shown on this page.",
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

  return (
    <>
      {isHome ? (
        <>
          <Hero onSearch={setSearchTerm} />
          <main>
            <Introduction />
            <Posts searchTerm={searchTerm} />
            <FeaturedCities />
            <EditorialPrinciples />
          </main>
        </>
      ) : (
        <>
          <Header pageHeader overlay={isAbout || isContact} onSearch={setSearchTerm} />
          <main className="inner-page">
            {isAbout && <AboutPage />}
            {isBlog && <BlogPage searchTerm={searchTerm} />}
            {isContact && <ContactPage />}
            {!isAbout && !isBlog && !isContact && <ArticlePage slug={slug} />}
          </main>
        </>
      )}
      <Footer />
      <ScrollToTop />
    </>
  );
}
