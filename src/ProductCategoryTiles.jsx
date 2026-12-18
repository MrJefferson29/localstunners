import { productCategories } from "../product-categories.js";

const categorySymbols = ["⌂", "◇", "◌", "▤", "＋"];

export default function ProductCategoryTiles({ selectedCategory, onSelect }) {
  return (
    <div className="market-category-tiles" role="group" aria-label="Product categories" tabIndex={0}>
      {productCategories.map((category, index) => (
        <button
          type="button"
          className={`market-category-tile category-tone-${index}${selectedCategory === category ? " is-active" : ""}`}
          key={category}
          aria-pressed={selectedCategory === category}
          onClick={() => onSelect(selectedCategory === category ? "" : category)}
        >
          <span className="market-category-symbol" aria-hidden="true">{categorySymbols[index]}</span>
          <span className="market-category-name">{category}</span>
          <span className="market-category-action">Explore <span aria-hidden="true">→</span></span>
        </button>
      ))}
    </div>
  );
}
