import React, { useState } from "react";

/**
 * Ask UI: input for natural-language query; on submit calls POST /api/ask and invokes onResults.
 */
export default function AskBox({ onResults, disabled }) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q || disabled) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        onResults?.({ products: [], summary: null, error: data.error });
        return;
      }
      onResults?.({
        products: data.products || [],
        summary: data.summary || null,
        productIds: data.productIds || [],
      });
    } catch (err) {
      setError("Network error. Is the backend running?");
      onResults?.({ products: [], summary: null, error: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="ask-box" aria-label="Ask about products">
      <form onSubmit={handleSubmit} className="ask-box__form">
        <label htmlFor="ask-input" className="ask-box__label">
          Ask in natural language (e.g. Show me budget laptops or gaming gear)
        </label>
        <div className="ask-box__row">
          <input
            id="ask-input"
            type="text"
            className="ask-box__input"
            placeholder="e.g. budget laptops, gaming gear"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={disabled || loading}
            autoComplete="off"
          />
          <button type="submit" className="ask-box__submit" disabled={!query.trim() || loading}>
            {loading ? "Searching..." : "Ask"}
          </button>
        </div>
      </form>
      {error && <p className="ask-box__error" role="alert">{error}</p>}
    </section>
  );
}
