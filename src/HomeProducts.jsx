import { useEffect, useState } from "react";
import { ProductCard } from "./ProductCard.jsx";
import ProductCategoryTiles from "./ProductCategoryTiles.jsx";

export default function HomeProducts({ searchTerm = "" }) {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({ limit: "8" });
    if (category) query.set("category", category);
    if (searchTerm.trim()) query.set("search", searchTerm.trim());

    fetch(`/api/marketplace/products?${query}`, {
      signal: controller.signal,
      credentials: "same-origin",
    })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Products could not be loaded.");
        setProducts(result.products);
        setError("");
      })
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [category, searchTerm]);

  return (
    <section className="market-catalog home-market-catalog" aria-labelledby="home-products-title">
      <div className="market-category-heading">
        <div>
          <p className="market-eyebrow">Find something you’ll love</p>
          <h2 id="home-products-title">Shop by category</h2>
        </div>
        <a className="market-text-link" href="/marketplace/">Browse all products <span aria-hidden="true">→</span></a>
      </div>
      <ProductCategoryTiles selectedCategory={category} onSelect={setCategory} />
      <div className="market-home-products-heading">
        <div>
          <p className="market-eyebrow">{category || (searchTerm.trim() ? "Search results" : "The latest finds")}</p>
          <h2>{category || (searchTerm.trim() ? "Matching products" : "Featured products")}</h2>
        </div>
      </div>
      {loading && <p className="market-state" role="status">Loading products…</p>}
      {error && <p className="market-state market-error" role="alert">{error}</p>}
      {!loading && !error && products.length === 0 && (
        <div className="market-empty">
          <h3>{category ? `No products in ${category} yet` : searchTerm.trim() ? "No matching products" : "The shelves are waiting."}</h3>
          <p>{searchTerm.trim() ? "Try another search." : "Check back soon for new listings."}</p>
        </div>
      )}
      {!loading && !error && products.length > 0 && (
        <div className="market-product-grid">
          {products.map((product) => <ProductCard key={product.id} product={product} compact />)}
        </div>
      )}
    </section>
  );
}
