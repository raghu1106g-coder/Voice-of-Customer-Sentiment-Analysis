import { useState } from 'react'
import { Search, Sparkles, CheckCircle, AlertCircle } from 'lucide-react'
import { Stars, Badge, PageHeader, Empty } from '../components/ui'
import { supabase, SEMANTIC_SEARCH_WEBHOOK } from '../services/supabase'
import type { SemanticSearchResult, SemanticSearchAnalysis } from '../types'

const EXAMPLES = ['battery life', 'connectivity issues', 'scroll wheel', 'ergonomics', 'gaming performance']

interface SearchState {
  type: 'reviews' | 'analysis'
  data: SemanticSearchResult[] | SemanticSearchAnalysis
}

export default function SemanticSearch() {
  const [query,   setQuery]   = useState('')
  const [searchState, setSearchState] = useState<SearchState | null>(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState<string | null>(null)
  const [searched, setSearched] = useState(false)

  async function runSearch(q: string) {
    if (!q.trim()) return
    setQuery(q)
    setLoading(true)
    setError(null)
    setSearched(true)

    try {
      if (SEMANTIC_SEARCH_WEBHOOK && !SEMANTIC_SEARCH_WEBHOOK.includes('your-n8n')) {
        const res = await fetch(SEMANTIC_SEARCH_WEBHOOK, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: q }),
        })
        const json = await res.json()
        // Log raw webhook response
        // eslint-disable-next-line no-console
        console.log('Semantic webhook response:', json)

        // Detect if response is structured analysis or array of reviews
        if (Array.isArray(json) && json.length > 0) {
          const first = json[0]
          if (first && (first.key_issues || first.positives || first.negatives)) {
            setSearchState({ type: 'analysis', data: first })
          } else {
            setSearchState({ type: 'reviews', data: json })
          }
        } else if (json && (json.key_issues || json.positives || json.negatives)) {
          setSearchState({ type: 'analysis', data: json })
        } else {
          setSearchState(null)
        }
      } else {
        // Direct Supabase RPC
        const { data: rows, error: err } = await supabase
          .rpc('match_reviews', { query_text: q, match_count: 10 })
        if (err) throw err
        setSearchState({ type: 'reviews', data: rows ?? [] })
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Search failed. Check your webhook URL in services/supabase.ts')
      setSearchState(null)
    } finally {
      setLoading(false)
    }
  }


  return (
    <div className="p-8 max-w-5xl mx-auto">
      <PageHeader
        title="Semantic Search"
        sub="Find reviews by meaning, not just keywords"
      />

      {/* Search input */}
      <div className="relative mb-4">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-dim" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && runSearch(query)}
          placeholder="Search reviews by meaning…"
          className="w-full bg-steel border border-frost rounded-xl pl-10 pr-4 py-3.5 text-light text-sm placeholder-dim focus:outline-none focus:border-glow transition-colors"
        />
        <button
          onClick={() => runSearch(query)}
          disabled={loading || !query.trim()}
          className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-glow text-ink rounded-lg text-xs font-semibold disabled:opacity-40 transition-opacity font-display"
        >
          {loading ? 'Searching…' : 'Search'}
        </button>
      </div>

      {/* Example queries */}
      <div className="flex gap-2 flex-wrap mb-8">
        <span className="text-[11px] font-mono text-dim uppercase tracking-widest self-center">Try:</span>
        {EXAMPLES.map(ex => (
          <button
            key={ex}
            onClick={() => runSearch(ex)}
            className="text-xs px-3 py-1 bg-mist border border-frost rounded-full text-dim hover:text-light hover:border-glow transition-colors font-mono"
          >
            {ex}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-danger/10 border border-danger/30 rounded-xl p-4 mb-6 text-sm text-danger">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="space-y-4">
          <div className="h-40 bg-steel border border-frost rounded-xl animate-pulse" />
          <div className="h-40 bg-steel border border-frost rounded-xl animate-pulse" />
        </div>
      )}

      {/* Results - Analysis Format */}
      {!loading && searched && searchState?.type === 'analysis' && searchState.data && (() => {
        const analysis = searchState.data as SemanticSearchAnalysis
        const positives = analysis.positives ?? (Array.isArray(analysis.key_issues) ? analysis.key_issues : analysis.key_issues?.positives ?? [])
        const negatives = analysis.negatives ?? (Array.isArray(analysis.key_issues) ? [] : analysis.key_issues?.negatives ?? analysis.key_issues?.negatives_or_mixed ?? [])

        return (
          <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-semibold text-light flex items-center gap-2">
                  <Sparkles size={18} className="text-glow" />
                  Analysis for "{query}"
                </h3>
                
              </div>
            </div>

            {/* Analysis Summary */}
            {analysis.summary && (
              <div className="bg-steel border border-frost rounded-xl p-6">
                <h4 className="text-sm font-semibold text-glow mb-3 uppercase tracking-wide">Summary</h4>
                <p className="text-sm text-light leading-relaxed">
                  {analysis.summary}
                </p>
              </div>
            )}

            {/* Two-column comparative layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-steel border border-frost rounded-xl p-6 hover:border-glow/30 transition-colors">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle size={18} className="text-glow" />
                  <h4 className="text-sm font-semibold text-glow uppercase tracking-wide">Positives</h4>
                </div>
                <div className="space-y-3">
                  {positives.length > 0 ? positives.map((item, idx) => (
                    <div key={idx} className="rounded-2xl border border-glow/10 bg-glow/5 p-3 text-xs text-light leading-snug">
                      {item}
                    </div>
                  )) : (
                    <p className="text-xs text-dim">No positive highlights were returned.</p>
                  )}
                </div>
              </div>

              <div className="bg-steel border border-frost rounded-xl p-6 hover:border-danger/30 transition-colors">
                <div className="flex items-center gap-2 mb-4">
                  <AlertCircle size={18} className="text-danger" />
                  <h4 className="text-sm font-semibold text-danger uppercase tracking-wide">Negatives</h4>
                </div>
                <div className="space-y-3">
                  {negatives.length > 0 ? negatives.map((item, idx) => (
                    <div key={idx} className="rounded-2xl border border-danger/10 bg-danger/5 p-3 text-xs text-light leading-snug">
                      {item}
                    </div>
                  )) : (
                    <p className="text-xs text-dim">No negative highlights were returned.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Results - Reviews Format */}
      {!loading && searched && searchState?.type === 'reviews' && searchState.data && (Array.isArray(searchState.data) && (searchState.data as SemanticSearchResult[]).length > 0) && (
        <div className="space-y-3">
          <p className="text-xs text-dim font-mono mb-4">
            {(searchState.data as SemanticSearchResult[]).length} results for <span className="text-glow">"{query}"</span>
          </p>
          {(searchState.data as SemanticSearchResult[]).map((r, i) => {
            const sim = typeof r.similarity === 'number'
              ? Math.round(r.similarity * 100) : null
            return (
              <div key={r.review_id ?? i} className="bg-steel border border-frost rounded-xl p-5 hover:border-glow/40 transition-colors">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div>
                    <p className="text-sm font-medium text-light mb-1">
                      {r.review_title || 'Review'}
                    </p>
                    <div className="flex items-center gap-2">
                      <Stars rating={r.rating ?? 0} />
                      <span className="text-[10px] font-mono text-dim">{r.product_asin}</span>
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-2">
                    {sim !== null && (
                      <div className="flex items-center gap-1">
                        <Sparkles size={10} className="text-glow" />
                        <span className="text-xs font-mono text-glow">{sim}%</span>
                      </div>
                    )}
                    <Badge label={`#${i + 1}`} />
                  </div>
                </div>
                <p className="text-xs text-dim leading-relaxed line-clamp-3">{r.review_text}</p>
              </div>
            )
          })}
        </div>
      )}

      {/* No results message */}
      {!loading && searched && !searchState && !error && (
        <Empty message="No results found. Try a different query." />
      )}

      {/* Empty state before search */}
      {!searched && !loading && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-12 h-12 rounded-full bg-glow/10 flex items-center justify-center mb-4">
            <Search size={20} className="text-glow" />
          </div>
          <p className="text-sm text-dim">Type a query above to search reviews by meaning</p>
          <p className="text-xs text-dim/60 mt-1">Powered by AI-driven semantic analysis</p>
        </div>
      )}
    </div>
  )
}
