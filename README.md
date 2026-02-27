# Product Discovery — Full-Stack Assessment

Mini product-discovery experience: a Node/Express backend with an LLM-powered "Ask" endpoint, and a React frontend with product cards, category filters, and a product-detail modal.

---

## What's implemented

### Backend (Node/Express — `backend/`)

| Endpoint | Description |
|---|---|
| `GET /api/products` | List all products. Optional query params: `category`, `q` (keyword search in name, description, tags) |
| `GET /api/products/:id` | Single product by ID |
| `POST /api/ask` | Body `{ "query": "..." }` → calls LLM → returns `{ productIds, summary, products }` |
| `POST /api/products/:id/blurb` | Calls LLM to generate a punchy one-liner for a single product (used by the detail modal) |

- **Product catalog:** 8 products (`backend/data/products.json`), each with `id`, `name`, `category`, `price`, `description`, `tags`
- **LLM:** [OpenRouter](https://openrouter.ai) (OpenAI-compatible). Default model: `openai/gpt-4o-mini` (override with `OPENROUTER_MODEL`)
- API key read from env (`OPENROUTER_API_KEY`) — never committed to source
- LLM errors (rate limit, bad key, timeout) return safe HTTP 429 / 401 / 502 messages

### Frontend (React + Vite — `frontend/`)

- **Product list** — responsive card grid loaded from `GET /api/products`
- **Category filter** — pill buttons filter the all-products view client-side
- **Ask UI** — natural-language input; calls `POST /api/ask`; shows AI summary + matching product cards; "← Show all products" button resets view
- **Product detail modal** — click any card to open a modal with full details + AI-generated one-liner (from `POST /api/products/:id/blurb`)
- **State & data flow** — `useState` / `useEffect`, loading & error states throughout
- **Reusable components:** `ProductCard`, `ProductList`, `ProductModal`, `AskBox`

### AI/LLM

- Prompt includes the full product catalog (id, name, category, price, tags) as context
- Instructs the model to return strict JSON: `{ "productIds": [...], "summary": "..." }`
- Response is parsed with a regex fallback; invalid/missing JSON returns a graceful error
- All LLM failures are caught and return a user-safe message (never exposes raw errors or keys)

---

## How to run

### Prerequisites

- Node.js ≥ 18
- An [OpenRouter](https://openrouter.ai/keys) API key (free tier works)

### 1. Clone & install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Set environment variables

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` and set your key:

```
OPENROUTER_API_KEY=sk-or-...your-key-here...
OPENROUTER_MODEL=openai/gpt-4o-mini   # optional — this is the default
PORT=3002                              # optional — must match vite.config.js proxy target
```

> **Never commit `.env`.** It is already in `.gitignore`.

### 3. Run

**Terminal 1 — API (port 3002):**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend (port 5173):**
```bash
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

The Vite dev server proxies all `/api/*` requests to `http://localhost:3002`.

---

## Example queries for the Ask box

- `Show me budget laptops`
- `What's good for gaming?`
- `I need something portable under $150`
- `Best laptop for students`

---

## Tech stack

| Layer | Technology |
|---|---|
| Backend | Node.js 18+, Express 4, `openai` SDK (OpenRouter), `dotenv`, `cors` |
| Frontend | React 18, Vite 5 |
| LLM | OpenRouter (default: `openai/gpt-4o-mini`) |

---

## Time spent

~3 hours (backend + LLM integration + frontend + README).
# FSD_Assignment
