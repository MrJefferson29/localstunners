import { useEffect, useMemo, useState } from "react";
import { productCategories, quantityUnits } from "../product-categories.js";
import { formatProductQuantity, ProductCard } from "./ProductCard.jsx";
import ProductCategoryTiles from "./ProductCategoryTiles.jsx";

const apiBase = "/api/marketplace";
const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const quantityNumber = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });
const enquiryEmail = "globalcamabiscollective@gmail.com";

async function requestApi(path, options = {}) {
  const response = await fetch(`${apiBase}${path}`, {
    credentials: "same-origin",
    ...options,
  });
  if (response.status === 204) return null;
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || `Request failed (${response.status}).`);
  return result;
}

function MarketplaceHeader({ user, onLogout }) {
  return (
    <header className="market-header">
      <a className="market-brand" href="/marketplace/">
        <span className="market-wordmark" aria-label="Global Cannabis Collective">
          <span>Global</span>
          <span>Cannabis Collective</span>
        </span>
        <span>Marketplace</span>
      </a>
      <nav aria-label="Marketplace navigation">
        <a href="/marketplace/">Browse products</a>
        {user && (
          <>
            <a href="/marketplace/manage/">Your listings</a>
            <button type="button" className="market-nav-button" onClick={onLogout}>Sign out</button>
          </>
        )}
        <a href="/">Travel guides</a>
      </nav>
    </header>
  );
}

function ProductListing() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState(() => new URLSearchParams(window.location.search).get("search") || "");
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get("search") || "");
  const [category, setCategory] = useState(() => {
    const requested = new URLSearchParams(window.location.search).get("category") || "";
    return productCategories.includes(requested) ? requested : "";
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ limit: "60" });
    if (query) params.set("search", query);
    if (category) params.set("category", category);
    setLoading(true);
    fetch(`${apiBase}/products?${params}`, {
      signal: controller.signal,
      credentials: "same-origin",
    })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Products could not be loaded.");
        setProducts(result.products);
        setError("");
      })
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") setError(fetchError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [category, query]);

  function submitSearch(event) {
    event.preventDefault();
    setQuery(search.trim());
  }

  return (
    <main className="market-main">
      <section className="market-hero">
        <p className="market-eyebrow">GLOBAL CANNABIS COLLECTIVE</p>
        <h1>PREMIUM QUALITY, RESPONSIBLY SOURCED.</h1>
        <p>Discover Products Tailored To Your Needs And Region.</p>
      </section>
      <section className="market-catalog" aria-labelledby="market-catalog-title">
        <div className="market-category-heading">
          <div>
            <p className="market-eyebrow">Explore the collection</p>
            <h2>Shop by category</h2>
          </div>
        </div>
        <ProductCategoryTiles selectedCategory={category} onSelect={setCategory} />
        <div className="market-section-heading">
          <div>
            <p className="market-eyebrow">{category || "Thoughtfully listed"}</p>
            <h2 id="market-catalog-title">{category || "Explore products"}</h2>
          </div>
          <form className="market-search" onSubmit={submitSearch} role="search">
            <label className="visually-hidden" htmlFor="market-search">Search products</label>
            <input id="market-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products" />
            <button type="submit">Search</button>
          </form>
        </div>
        {loading && <p className="market-state" role="status">Loading products…</p>}
        {error && <p className="market-state market-error" role="alert">{error}</p>}
        {!loading && !error && products.length === 0 && (
          <div className="market-empty">
            <h3>{query || category ? "No matching products" : "The shelves are waiting."}</h3>
            <p>{query || category ? "Try another search or category." : "Check back soon for new listings."}</p>
          </div>
        )}
        {!loading && !error && products.length > 0 && (
          <div className="market-product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
        )}
        <p className="market-no-checkout">Listings are for enquiry only. No checkout or payment is collected on this site.</p>
      </section>
    </main>
  );
}

function ProductDetail({ productId }) {
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    requestApi(`/products/${encodeURIComponent(productId)}`)
      .then((productResult) => {
        if (!active) return;
        setProduct(productResult.product);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [productId]);

  if (loading) return <main className="market-main"><p className="market-state">Loading product…</p></main>;
  if (error || !product) {
    return (
      <main className="market-main">
        <div className="market-empty">
          <h1>{error ? "Product unavailable" : "Product not found"}</h1>
          <p>{error || "This listing may have been removed."}</p>
          <a className="market-button" href="/marketplace/">Back to products</a>
        </div>
      </main>
    );
  }

  const image = product.images[selectedImage];
  const productUrl = new URL(`/marketplace/${encodeURIComponent(product.id)}/`, window.location.origin).href;
  const enquirySubject = `Product enquiry: ${product.name}`;
  const enquiryBody = [
    "Hello Global Cannabis Collective,",
    "",
    "I am interested in purchasing this product:",
    `Product: ${product.name}`,
    `Category: ${product.category}`,
    `Price: ${money.format(product.price)}`,
    `Quantity listed: ${formatProductQuantity(product)}`,
    `Description: ${product.description}`,
    "Quantity I am interested in: [Enter quantity]",
    `Product link: ${productUrl}`,
    "",
    "Please let me know about availability and the next steps.",
    "",
    "My name: [Enter your name]",
    "My location: [Enter your city and country]",
  ].join("\n");
  const enquiryHref = `mailto:${enquiryEmail}?subject=${encodeURIComponent(enquirySubject)}&body=${encodeURIComponent(enquiryBody)}`;

  return (
    <main className="market-main">
      <a className="market-back-link" href="/marketplace/">← Back to products</a>
      <article className="market-detail">
        <div className="market-gallery">
          <div className="market-detail-image">
            {image ? <img src={image.url} alt={product.name} /> : <span>No image</span>}
          </div>
          {product.images.length > 1 && (
            <div className="market-thumbnails" aria-label="Product images">
              {product.images.map((item, index) => (
                <button
                  type="button"
                  key={item.publicId}
                  className={index === selectedImage ? "is-selected" : ""}
                  aria-label={`Show product image ${index + 1}`}
                  aria-pressed={index === selectedImage}
                  onClick={() => setSelectedImage(index)}
                >
                  <img src={item.url} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="market-detail-copy">
          <p className="market-eyebrow">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="market-detail-price">{money.format(product.price)}</p>
          <p className={`market-stock${product.quantity === 0 ? " is-unavailable" : ""}`}>
            {product.quantity > 0 ? `${formatProductQuantity(product)} available` : "Currently unavailable"}
          </p>
          <div className="market-description">{product.description}</div>
          {product.quantity > 0 ? (
            <a className="market-button" href={enquiryHref}>Enquire about this item <span aria-hidden="true">→</span></a>
          ) : (
            <p className="market-unavailable-note">This item is currently unavailable.</p>
          )}
          <p className="market-no-checkout">Your email app will open with the product details ready to send.</p>
        </div>
      </article>
    </main>
  );
}

function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { user } = await requestApi(`/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      onLogin(user);
      window.location.assign("/marketplace/manage/");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="market-main">
      <section className="market-auth-card">
        <p className="market-eyebrow">Seller account</p>
        <h1>{mode === "login" ? "Welcome back." : "Create your account."}</h1>
        <p>Sign in to create and manage your product listings.</p>
        <form className="market-form" onSubmit={submit}>
          <label htmlFor="seller-email">Email address</label>
          <input id="seller-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} />
          <label htmlFor="seller-password">Password</label>
          <input id="seller-password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={mode === "login" ? 1 : 10} maxLength={72} value={password} onChange={(event) => setPassword(event.target.value)} />
          {mode === "register" && <small>Use at least 10 characters.</small>}
          {error && <p className="market-form-error" role="alert">{error}</p>}
          <button className="market-button" type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button>
        </form>
        <p className="market-auth-switch">
          {mode === "login" ? "New to the marketplace?" : "Already have an account?"}{" "}
          <button type="button" onClick={() => { setError(""); setMode(mode === "login" ? "register" : "login"); }}>
            {mode === "login" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </section>
    </main>
  );
}

function ListingForm({ product, onSaved, onCancel }) {
  const [name, setName] = useState(product?.name || "");
  const [category, setCategory] = useState(product?.category || productCategories[0]);
  const [price, setPrice] = useState(product?.price ?? "");
  const [quantity, setQuantity] = useState(product?.quantity ?? "");
  const [quantityUnit, setQuantityUnit] = useState(product?.quantityUnit || "lb");
  const [description, setDescription] = useState(product?.description || "");
  const [keptImages, setKeptImages] = useState(product?.images || []);
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const remainingSlots = 4 - keptImages.length;
  const filePreviews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);

  useEffect(() => () => filePreviews.forEach((url) => URL.revokeObjectURL(url)), [filePreviews]);

  function chooseFiles(event) {
    const chosen = Array.from(event.target.files || []);
    setFiles(chosen.slice(0, remainingSlots));
    setError(chosen.length > remainingSlots ? `Choose no more than ${remainingSlots} additional image${remainingSlots === 1 ? "" : "s"}.` : "");
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const formData = new FormData();
    formData.set("name", name);
    formData.set("category", category);
    formData.set("price", price);
    formData.set("quantity", quantity);
    formData.set("quantityUnit", quantityUnit);
    formData.set("description", description);
    if (product) formData.set("keepImageIds", JSON.stringify(keptImages.map((image) => image.publicId)));
    files.forEach((file) => formData.append("images", file));
    try {
      const result = await requestApi(product ? `/products/${product.id}` : "/products", {
        method: product ? "PUT" : "POST",
        body: formData,
      });
      onSaved(result.product);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="market-form market-listing-form" onSubmit={submit}>
      <div className="market-form-heading">
        <div>
          <p className="market-eyebrow">{product ? "Update listing" : "New listing"}</p>
          <h2>{product ? "Edit product" : "Add a product"}</h2>
        </div>
        {onCancel && <button type="button" className="market-cancel" onClick={onCancel}>Cancel</button>}
      </div>
      <label htmlFor="product-name">Product name</label>
      <input id="product-name" required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} />
      <label htmlFor="product-category">Category</label>
      <select id="product-category" required value={category} onChange={(event) => setCategory(event.target.value)}>
        {productCategories.map((item) => <option key={item} value={item}>{item}</option>)}
      </select>
      <div className="market-field-row">
        <div>
          <label htmlFor="product-price">Price (GBP)</label>
          <input id="product-price" type="number" min="0" max="1000000" step="0.01" required value={price} onChange={(event) => setPrice(event.target.value)} />
        </div>
        <div className="market-quantity-field">
          <label htmlFor="product-quantity">Available quantity</label>
          <div className="market-quantity-input">
            <input id="product-quantity" type="number" min="0" max="1000000" step="0.01" required value={quantity} onChange={(event) => setQuantity(event.target.value)} />
            <select aria-label="Quantity unit" value={quantityUnit} onChange={(event) => setQuantityUnit(event.target.value)}>
              {quantityUnits.map((unit) => <option key={unit} value={unit}>{unit === "g" ? "Grams (g)" : "Pounds (lb)"}</option>)}
            </select>
          </div>
        </div>
      </div>
      <label htmlFor="product-description">Description</label>
      <textarea id="product-description" rows="6" required maxLength={5000} value={description} onChange={(event) => setDescription(event.target.value)} />
      {keptImages.length > 0 && (
        <fieldset className="market-image-fieldset">
          <legend>Current images · choose any to remove</legend>
          <div className="market-manage-images">
            {keptImages.map((image) => (
              <button type="button" key={image.publicId} className="market-manage-image" aria-label="Remove image" onClick={() => setKeptImages((items) => items.filter((item) => item.publicId !== image.publicId))}>
                <img src={image.url} alt="" /><span aria-hidden="true">×</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <label htmlFor="product-images">Product photos ({keptImages.length + files.length}/4)</label>
      <input id="product-images" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={remainingSlots <= 0} onChange={chooseFiles} />
      <p className="market-input-hint">JPEG, PNG or WebP. Up to four images, 5 MB each.</p>
      {filePreviews.length > 0 && (
        <div className="market-manage-images" aria-label="New images">
          {filePreviews.map((url) => <img className="market-manage-image-preview" key={url} src={url} alt="Selected product preview" />)}
        </div>
      )}
      {error && <p className="market-form-error" role="alert">{error}</p>}
      <button className="market-button" type="submit" disabled={busy}>{busy ? "Saving…" : product ? "Save changes" : "Publish listing"}</button>
    </form>
  );
}

function ManagePage({ user }) {
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    requestApi("/products/mine")
      .then(({ products: userProducts }) => { if (active) setProducts(userProducts); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  function savedProduct(product) {
    setProducts((current) => {
      const index = current.findIndex((item) => item.id === product.id);
      if (index < 0) return [product, ...current];
      return current.map((item) => item.id === product.id ? product : item);
    });
    setCreating(false);
    setEditing(null);
  }

  async function deleteProduct(product) {
    if (!window.confirm(`Delete "${product.name}" and its images? This cannot be undone.`)) return;
    try {
      await requestApi(`/products/${product.id}`, { method: "DELETE" });
      setProducts((items) => items.filter((item) => item.id !== product.id));
      if (editing?.id === product.id) setEditing(null);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="market-main market-manage">
      <div className="market-dashboard-heading">
        <div>
          <p className="market-eyebrow">Seller dashboard</p>
          <h1>Your listings</h1>
          <p>Signed in as {user.email}</p>
        </div>
        {!creating && !editing && <button type="button" className="market-button" onClick={() => setCreating(true)}>+ Add product</button>}
      </div>
      {(creating || editing) && (
        <ListingForm
          key={editing?.id || "new"}
          product={editing}
          onSaved={savedProduct}
          onCancel={() => { setCreating(false); setEditing(null); }}
        />
      )}
      {error && <p className="market-form-error" role="alert">{error}</p>}
      {loading && <p className="market-state">Loading your listings…</p>}
      {!loading && !error && products.length === 0 && !creating && !editing && (
        <div className="market-empty"><h2>No listings yet</h2><p>Add your first product to get started.</p></div>
      )}
      {!loading && products.length > 0 && (
        <div className="market-manage-list">
          {products.map((product) => (
            <article key={product.id} className="market-manage-row">
              <img src={product.images[0]?.url} alt="" />
              <div className="market-manage-product">
                <h2>{product.name}</h2>
                <p>{product.category} <span>·</span> {money.format(product.price)} <span>·</span> {quantityNumber.format(product.quantity)} {product.quantityUnit || "lb"}</p>
              </div>
              <div className="market-manage-actions">
                <button type="button" onClick={() => { setCreating(false); setEditing(product); }}>Edit</button>
                <button type="button" className="market-delete" onClick={() => deleteProduct(product)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default function Marketplace({ pathname }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const isLogin = pathname.replace(/\/+$/, "") === "/marketplace/login";
  const isManage = pathname.replace(/\/+$/, "") === "/marketplace/manage";
  const productMatch = pathname.match(/^\/marketplace\/([a-f\d]{24})\/?$/i);
  const productId = productMatch?.[1];

  useEffect(() => {
    document.title = isLogin
      ? "Seller Sign In | Local Stunners Marketplace"
      : isManage
        ? "Your Listings | Local Stunners Marketplace"
        : productId
          ? "Product Details | Local Stunners Marketplace"
          : "Marketplace | Local Stunners";
    requestApi("/auth/me")
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch(() => setUser(null))
      .finally(() => setAuthLoading(false));
  }, [isLogin, isManage, productId]);

  async function logout() {
    try {
      await requestApi("/auth/logout", { method: "POST" });
      setUser(null);
      window.location.assign("/marketplace/");
    } catch (error) {
      window.alert(error.message);
    }
  }

  return (
    <div className="marketplace-app">
      <MarketplaceHeader user={user} onLogout={logout} />
      {isLogin
        ? <AuthPage onLogin={setUser} />
        : isManage
          ? user
            ? <ManagePage user={user} />
            : authLoading
              ? <main className="market-main"><p className="market-state" role="status">Checking your account…</p></main>
              : <main className="market-main"><div className="market-empty"><h1>Sign in to manage listings</h1><p>Create an account or sign in to add and manage products.</p><a className="market-button" href="/marketplace/login/">Continue to sign in</a></div></main>
          : productId
            ? <ProductDetail productId={productId} />
            : pathname.replace(/\/+$/, "") === "/marketplace"
              ? <ProductListing />
              : <main className="market-main"><div className="market-empty"><h1>Page not found</h1><a className="market-button" href="/marketplace/">Browse products</a></div></main>}
      <footer className="market-footer">
        <a className="market-footer-brand" href="/" aria-label="Global Cannabis Collective home">
          <span>Global</span>
          <span>Cannabis Collective</span>
        </a>
        <span>Marketplace · Product enquiries only · No online checkout</span>
        <nav aria-label="Footer navigation">
          <a href="/marketplace/">Shop all</a>
          <a href="/about/">About</a>
          <a href="/contact/">Contact</a>
        </nav>
      </footer>
    </div>
  );
}
