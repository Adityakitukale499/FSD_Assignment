import "dotenv/config";
import express from "express";
import cors from "cors";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import OpenAI from "openai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

const productsPath = join(__dirname, "data", "products.json");
const products = JSON.parse(readFileSync(productsPath, "utf-8"));

app.get("/api/products", (req, res) => {
  try {
    const { category, q } = req.query;
    let result = [...products];
    if (category) {
      result = result.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }
    if (q && typeof q === "string") {
      const lower = q.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(lower) ||
          p.description?.toLowerCase().includes(lower) ||
          p.tags?.some((t) => t.toLowerCase().includes(lower))
      );
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

app.get("/api/products/:id", (req, res) => {
  const product = products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(product);
});

app.post("/api/products/:id/blurb", async (req, res) => {
  const product = products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "AI service not configured." });

  const model = process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini";
  const prompt = `Write a single punchy one-liner (max 20 words) that sells this product. Product: ${product.name} — ${product.description}. Category: ${product.category}. Price: $${product.price}. Return only the one-liner text, no quotes, no extra commentary.`;

  try {
    const openai = new OpenAI({ baseURL: "https://openrouter.ai/api/v1", apiKey });
    const completion = await openai.chat.completions.create({
      model,
      messages: [{ role: "user", content: prompt }],
      max_tokens: 60,
      temperature: 0.7,
    });
    const blurb = completion.choices?.[0]?.message?.content?.trim() || "";
    res.json({ blurb });
  } catch (err) {
    const code = err?.status === 429 ? 429 : err?.status === 401 ? 401 : 502;
    res.status(code).json({ error: "Could not generate blurb." });
  }
});

app.post("/api/ask", async (req, res) => {
  const query = req.body?.query;
  if (!query || typeof query !== "string") {
    return res.status(400).json({ error: "Missing or invalid 'query' in request body" });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "AI search is not configured. Set OPENROUTER_API_KEY in the server environment.",
    });
  }

  const productContext = products
    .map((p) => `id: ${p.id}, name: ${p.name}, category: ${p.category}, price: $${p.price}, tags: ${(p.tags || []).join(", ")}`)
    .join("\n");

  const systemPrompt = `You are a product discovery assistant. Given the following product catalog and a user query, respond with a JSON object only (no other text) in this exact format:
{"productIds": ["id1", "id2", ...], "summary": "One short sentence describing what you recommended and why."}

Product catalog:
${productContext}

Rules: productIds must be exact ids from the catalog. Include only products that match the user's intent. If nothing matches, use "productIds": [] and explain in summary. Keep summary under 100 words.`;

  const model = process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini";

  try {
    const openai = new OpenAI({
      baseURL: "https://openrouter.ai/api/v1",
      apiKey,
    });
    const completion = await openai.chat.completions.create({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: query.trim() },
      ],
      max_tokens: 300,
      temperature: 0.3,
    });

    const content = completion.choices?.[0]?.message?.content?.trim() || "";
    let productIds = [];
    let summary = "";

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      productIds = Array.isArray(parsed.productIds) ? parsed.productIds : [];
      summary = typeof parsed.summary === "string" ? parsed.summary : "";
    } else {
      summary = content || "No structured response from the assistant.";
    }

    const matchedProducts = products.filter((p) => productIds.includes(p.id));
    res.json({
      productIds,
      summary,
      products: matchedProducts,
    });
  } catch (err) {
    const code = err?.status === 429 ? 429 : err?.status === 401 ? 401 : 502;
    const message =
      err?.status === 429
        ? "AI service rate limit reached. Please try again shortly."
        : err?.status === 401
          ? "AI service configuration error."
          : "AI search is temporarily unavailable. Please try again.";
    res.status(code).json({ error: message });
  }
});

app.listen(PORT, () => {
  console.log(`Product Discovery API running at http://localhost:${PORT}`);
});
