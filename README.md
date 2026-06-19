# ReviewIQ — Customer Intelligence Platform

A polished, investor-demo-ready frontend for your Amazon review intelligence pipeline.

## Stack
- **React 18** + **Vite** + **TypeScript**
- **TailwindCSS** for styling
- **Recharts** for charts
- **Supabase JS** for data
- **React Router** for navigation

---

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Configuration

### 1. Supabase (already set)
Your credentials are pre-filled in `src/services/supabase.ts`.
If they change, update `SUPABASE_URL` and `SUPABASE_ANON`.

### 2. Semantic Search Webhook
In `src/services/supabase.ts`, set `SEMANTIC_SEARCH_WEBHOOK` to your n8n webhook URL.

**If you haven't set up the n8n webhook yet**, the search page will fall back to a direct Supabase RPC call (`match_reviews`). To enable that, create this function in Supabase SQL editor:

```sql
create or replace function match_reviews(
  query_text text,
  match_count int default 10
)
returns table (
  review_id text,
  product_asin text,
  review_title text,
  review_text text,
  rating int,
  similarity float
)
language plpgsql as $$
declare
  query_embedding vector(1024);
begin
  -- This requires a Mistral embedding first; simplest approach is via n8n webhook
  return query
    select r.review_id, r.product_asin, r.review_title, r.review_text, r.rating, 0.0
    from reviews r
    where r.review_text ilike '%' || query_text || '%'
    limit match_count;
end;
$$;
```

---

## Pages

| Route | Page |
|---|---|
| `/` | Executive Dashboard — KPIs, charts |
| `/products` | Product Explorer — all ASINs |
| `/products/:asin` | Product Detail — issues, sentiment, quotes |
| `/search` | Semantic Search — embedding-powered |
| `/analysis` | Sentiment Explorer — filter by sentiment |
| `/issues` | Issue Intelligence Center — table + heatmap |

---

## Supabase Tables Required

| Table | Used by |
|---|---|
| `reviews` | All pages |
| `review_analysis` | Sentiment, Dashboard, Product Detail |
| `review_embeddings` | Semantic Search (via n8n) |
| `issue_intelligence` | Issues, Product Detail |

---

## Customisation Tips

- **Colors**: edit `tailwind.config.js` → `theme.extend.colors`
- **Brand name**: edit `src/layouts/Layout.tsx` → the `<span>` with "ReviewIQ"
- **Add a page**: create `src/pages/YourPage.tsx`, add a route in `src/App.tsx`, add nav in `src/layouts/Layout.tsx`
- **Add KPIs**: edit `src/pages/Dashboard.tsx`

---

## Build for production

```bash
npm run build
```

Output in `dist/` — deploy to Vercel, Netlify, or any static host.
