import React, { useState, useEffect, useCallback } from "react";
import AskBox from "./components/AskBox";
import ProductList from "./components/ProductList";
import ProductModal from "./components/ProductModal";
import "./App.css";

const API_BASE = "/api";

const CATEGORIES = ["All", "Laptops", "Audio", "Accessories", "Monitors", "Storage"];

export default function App() {
  const [allProducts, setAllProducts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState(null);
  const [askResultProducts, setAskResultProducts] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setListError(null);
    fetch(`${API_BASE}/products`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load products");
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setAllProducts(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (!cancelled) setListError(err.message || "Could not load products.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const handleAskResults = useCallback(({ products: askProducts, summary: askSummary }) => {
    setAskResultProducts(askProducts);
    setSummary(askSummary ?? null);
    setActiveCategory("All");
  }, []);

  const handleClearAsk = () => {
    setAskResultProducts(null);
    setSummary(null);
  };

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    setAskResultProducts(null);
    setSummary(null);
  };

  const isAskMode = askResultProducts !== null;

  const displayProducts = isAskMode
    ? askResultProducts
    : activeCategory === "All"
      ? allProducts
      : allProducts.filter((p) => p.category === activeCategory);

  const emptyMessage =
    isAskMode && askResultProducts.length === 0
      ? "No matching products found. Try a different question."
      : null;

  return (
    <div className="app">
      <header className="app__header">
        <h1>Product Discovery</h1>
        <p className="app__subtitle">Browse products or ask a question in plain language.</p>
      </header>

      <main className="app__main">
        <AskBox onResults={handleAskResults} disabled={loading} />

        {summary && (
          <div className="app__summary" role="status">
            <strong>AI summary:</strong> {summary}
          </div>
        )}

        <section className="app__products" aria-label="Product list">
          <div className="app__products-header">
            <h2 className="app__products-title">
              {isAskMode ? "Ask results" : "All products"}
            </h2>
            {isAskMode ? (
              <button className="app__clear-btn" onClick={handleClearAsk}>
                ← Show all products
              </button>
            ) : (
              <div className="app__categories" role="group" aria-label="Filter by category">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    className={`app__cat-btn${activeCategory === cat ? " app__cat-btn--active" : ""}`}
                    onClick={() => handleCategoryChange(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
          <ProductList
            products={displayProducts}
            loading={loading}
            error={listError}
            emptyMessage={emptyMessage}
            onProductClick={setSelectedProduct}
          />
        </section>
      </main>

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}
