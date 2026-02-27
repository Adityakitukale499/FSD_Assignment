import React, { useState, useEffect, useCallback } from "react";

export default function ProductModal({ product, onClose }) {
  const [blurb, setBlurb] = useState(null);
  const [blurbLoading, setBlurbLoading] = useState(false);

  const fetchBlurb = useCallback(async () => {
    if (!product) return;
    setBlurbLoading(true);
    setBlurb(null);
    try {
      const res = await fetch(`/api/products/${product.id}/blurb`, { method: "POST" });
      const data = await res.json();
      if (res.ok) setBlurb(data.blurb || null);
    } catch {
      // silently skip blurb on error
    } finally {
      setBlurbLoading(false);
    }
  }, [product]);

  useEffect(() => {
    if (product) fetchBlurb();
  }, [product, fetchBlurb]);

  useEffect(() => {
    const handleKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  if (!product) return null;
  const { name, category, price, description, tags } = product;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label={name} onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal__close" onClick={onClose} aria-label="Close">✕</button>
        <div className="modal__header">
          <span className="modal__category">{category}</span>
          <span className="modal__price">${Number(price).toFixed(2)}</span>
        </div>
        <h2 className="modal__name">{name}</h2>
        {blurbLoading && <p className="modal__blurb modal__blurb--loading">Generating AI summary…</p>}
        {blurb && !blurbLoading && (
          <p className="modal__blurb">
            <span className="modal__blurb-label">AI take: </span>{blurb}
          </p>
        )}
        {description && <p className="modal__description">{description}</p>}
        {tags?.length > 0 && (
          <div className="modal__tags">
            {tags.map((t) => (
              <span key={t} className="modal__tag">{t}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
