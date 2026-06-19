import { useNavigate } from 'react-router-dom'
import { ChevronRight, Package } from 'lucide-react'
import { PageHeader, Stars, Badge, HealthBar, Spinner, Empty } from '../components/ui'
import { useProducts } from '../hooks/useData'

export default function Products() {
  const { data: products, loading } = useProducts()
  const navigate = useNavigate()

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <PageHeader
        title="Product Explorer"
        sub={`${products.length} products tracked`}
      />

      {loading ? <Spinner /> : products.length === 0 ? (
        <Empty message="No products found. Run your scraping workflow first." />
      ) : (
        <div className="bg-steel border border-frost rounded-xl overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_40px] gap-4 px-5 py-3 border-b border-frost">
            {['ASIN', 'Reviews', 'Avg Rating', 'Issues', 'Sentiment', 'Health', ''].map(h => (
              <span key={h} className="text-[10px] font-mono text-dim uppercase tracking-widest">{h}</span>
            ))}
          </div>

          {/* Rows */}
          {products.map((p, i) => (
            <div
              key={p.asin}
              onClick={() => navigate(`/products/${p.asin}`)}
              className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_40px] gap-4 px-5 py-3.5 cursor-pointer hover:bg-mist/60 transition-colors items-center border-b border-frost/40 last:border-0"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded bg-mist flex items-center justify-center shrink-0">
                  <Package size={12} className="text-dim" />
                </div>
                <span className="font-mono text-sm text-glow">{p.asin}</span>
              </div>
              <span className="text-sm text-light">{p.review_count.toLocaleString()}</span>
              <Stars rating={p.avg_rating} />
              <span className="text-sm text-light">{p.issue_count}</span>
              <Badge
                label={p.sentiment}
                variant={p.sentiment.toLowerCase() === 'positive' ? 'positive' : 'negative'}
              />
              <HealthBar score={p.health_score} />
              <ChevronRight size={14} className="text-dim" />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
