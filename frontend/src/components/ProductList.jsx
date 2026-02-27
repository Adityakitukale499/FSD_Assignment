import React from "react";
import ProductCard from "./ProductCard";

export default function ProductList({ products, loading, error, emptyMessage, onProductClick }) {
  if (loading) {
    return <div className="product-list product-list--loading">Loading products…</div>;
  }
  if (error) {
    return <div className="product-list product-list--error" role="alert">{error}</div>;
  }
  if (!products?.length) {
    return (
      <div className="product-list product-list--empty">
        {emptyMessage || "No products to show."}
      </div>
    );
  }
  return (
    <div className="product-list">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} onClick={onProductClick ? () => onProductClick(p) : undefined} />
      ))}
    </div>
  );
}
