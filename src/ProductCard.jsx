const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

export function formatProductQuantity(product) {
  const quantity = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 }).format(product.quantity);
  return `${quantity} ${product.quantityUnit || "lb"}`;
}

export function ProductCard({ product, compact = false }) {
  const image = product.images?.[0];
  return (
    <article className={`market-product-card${compact ? " is-compact" : ""}`}>
      <a href={`/marketplace/${product.id}/`} className="market-product-image">
        {image
          ? <img src={image.url} alt={product.name} loading="lazy" />
          : <span aria-hidden="true">Photo coming soon</span>}
        {product.quantity === 0 && <span className="market-sold-out">Unavailable</span>}
      </a>
      <div className="market-product-copy">
        <div className="market-product-labels">
          <span className="market-category-label">{product.category || "Other"}</span>
          <span className={`market-stock${product.quantity === 0 ? " is-unavailable" : ""}`}>
            {product.quantity > 0 ? `${formatProductQuantity(product)} available` : "Unavailable"}
          </span>
        </div>
        <h2><a href={`/marketplace/${product.id}/`}>{product.name}</a></h2>
        <p className="market-price">{money.format(product.price)}</p>
        <p className="market-product-description">{product.description}</p>
        <a className="market-text-link" href={`/marketplace/${product.id}/`}>
          View product <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  );
}
