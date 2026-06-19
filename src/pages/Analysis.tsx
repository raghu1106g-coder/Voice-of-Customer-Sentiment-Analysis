import { useState } from 'react'
import { PageHeader, Badge, Spinner, Empty } from '../components/ui'
import { useSentimentList } from '../hooks/useData'

type Filter = 'all' | 'positive' | 'negative' | 'neutral'

const FILTERS: { label: string; value: Filter }[] = [
  { label: 'All',      value: 'all'      },
  { label: 'Positive', value: 'positive' },
  { label: 'Neutral',  value: 'neutral'  },
  { label: 'Negative', value: 'negative' },
]

export default function Analysis() {
  const [filter, setFilter] = useState<Filter>('all')
  const { data, loading } = useSentimentList(filter)

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <PageHeader
        title="Sentiment Explorer"
        sub="AI-classified review sentiment and summaries"
      />

      {/* Filter tabs */}
      <div className="flex gap-1 mb-6 bg-steel border border-frost rounded-lg p-1 w-fit">
        {FILTERS.map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${
              filter === f.value
                ? 'bg-mist text-white'
                : 'text-dim hover:text-light'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : data.length === 0 ? (
        <Empty message="No reviews found. Run the sentiment workflow first." />
      ) : (
        <div className="space-y-3">
          {data.map(a => (
            <div key={a.review_id} className="bg-steel border border-frost rounded-xl p-5">
              <div className="flex items-start justify-between gap-4 mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge
                      label={a.sentiment}
                      variant={a.sentiment as 'positive' | 'negative' | 'neutral'}
                    />
                    <span className="text-[10px] font-mono text-dim">{a.product_asin}</span>
                    <span className="text-[10px] font-mono text-dim">{a.review_id}</span>
                  </div>
                  <p className="text-sm text-light leading-relaxed">{a.summary}</p>
                </div>
                {a.analyzed_at && (
                  <span className="text-[10px] font-mono text-dim shrink-0">
                    {new Date(a.analyzed_at).toLocaleDateString()}
                  </span>
                )}
              </div>

              {/* Key topics */}
              {a.key_topics?.length > 0 && (
                <div className="flex gap-1.5 flex-wrap mt-3">
                  {a.key_topics.map((t, i) => (
                    <span key={i} className="text-[10px] font-mono px-2 py-0.5 bg-mist border border-frost/50 rounded-full text-dim">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
