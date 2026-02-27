import React from "react";

export default function ProductCard({ product, onClick }) {
  if (!product) return null;
  const { id, name, category, price, description, tags } = product;
  return (
    <article
      className="product-card"
      data-product-id={id}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === "Enter" || e.key === " ") onClick(); } : undefined}
      style={onClick ? { cursor: "pointer" } : undefined}
    >
      <div className="product-card__header">
        <span className="product-card__category">{category}</span>
        <span className="product-card__price">${Number(price).toFixed(2)}</span>
      </div>
      <h3 className="product-card__name">{name}</h3>
      {description && <p className="product-card__description">{description}</p>}
      {tags?.length > 0 && (
        <div className="product-card__tags">
          {tags.map((t) => (
            <span key={t} className="product-card__tag">
              {t}
            </span>
          ))}
        </div>
      )}
      {onClick && <span className="product-card__hint">Click for details →</span>}
    </article>
  );
}
