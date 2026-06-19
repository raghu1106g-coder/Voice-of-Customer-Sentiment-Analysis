import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronDown, ChevronUp, Quote } from 'lucide-react'
import { useState } from 'react'
import {
  Stars, Badge, HealthBar, PriorityDot, Spinner, Empty
} from '../components/ui'
import { useProductDetail } from '../hooks/useData'

export default function ProductDetail() {
  const { asin = '' } = useParams<{ asin: string }>()
  const navigate = useNavigate()
  const { reviews, analysis, issues, loading, error } = useProductDetail(asin)
  const [expandedIssue, setExpandedIssue] = useState<string | null>(null)

  if (loading) return <div className="p-8"><Spinner /></div>
  if (error)   return <div className="p-8 text-danger text-sm">{error}</div>

  const pos = analysis.filter(a => a.sentiment === 'positive').length
  const neg = analysis.filter(a => a.sentiment === 'negative').length
  const tot = analysis.length || 1
  const avg = reviews.length
    ? reviews.reduce((s, r) => s + (r.rating ?? 0), 0) / reviews.length : 0
  const pSum   = issues.reduce((s, i) => s + (i.priority_score ?? 0), 0)
  const health = Math.max(0, Math.min(100, Math.round(100 - pSum / 10)))

  // Key topics aggregated
  const topicsMap: Record<string, number> = {}
  analysis.forEach(a => {
    (a.key_topics ?? []).forEach(t => { topicsMap[t] = (topicsMap[t] ?? 0) + 1 })
  })
  const topTopics = Object.entries(topicsMap)
    .sort(([,a],[,b]) => b - a).slice(0, 8)

  const posTopics = topTopics.filter(([t]) => {
    const s = analysis.filter(a => a.key_topics?.includes(t) && a.sentiment === 'positive').length
    return s > 0
  }).slice(0, 4)
  const negTopics = topTopics.filter(([t]) => {
    const s = analysis.filter(a => a.key_topics?.includes(t) && a.sentiment === 'negative').length
    return s > 0
  }).slice(0, 4)

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Back */}
      <button
        onClick={() => navigate('/products')}
        className="flex items-center gap-1.5 text-dim hover:text-light text-sm mb-6 transition-colors"
      >
        <ArrowLeft size={14} /> Back to Products
      </button>

      {/* Header card */}
      <div className="bg-steel border border-frost rounded-xl p-6 mb-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-mono text-dim uppercase tracking-widest mb-1">Product ASIN</p>
          <h1 className="font-display font-semibold text-2xl text-glow tracking-tight">{asin}</h1>
        </div>
        <div className="flex gap-8 flex-wrap">
          <div className="text-center">
            <p className="text-[10px] font-mono text-dim uppercase tracking-widest mb-1">Reviews</p>
            <p className="font-display font-semibold text-xl text-white">{reviews.length}</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] font-mono text-dim uppercase tracking-widest mb-1">Avg Rating</p>
            <Stars rating={Math.round(avg * 10) / 10} />
          </div>
          <div className="text-center">
            <p className="text-[10px] font-mono text-dim uppercase tracking-widest mb-1">Health Score</p>
            <HealthBar score={health} />
          </div>
          <div className="text-center">
            <p className="text-[10px] font-mono text-dim uppercase tracking-widest mb-1">Issues</p>
            <p className="font-display font-semibold text-xl text-white">{issues.length}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left column: themes */}
        <div className="lg:col-span-1 space-y-5">
          {/* Sentiment Summary */}
          <div className="bg-steel border border-frost rounded-xl p-5">
            <p className="text-[11px] font-mono text-dim uppercase tracking-widest mb-4">Sentiment</p>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-acid">Positive</span>
                  <span className="font-mono text-dim">{Math.round((pos/tot)*100)}%</span>
                </div>
                <div className="h-1.5 bg-frost rounded-full overflow-hidden">
                  <div className="h-full bg-acid rounded-full" style={{ width: `${(pos/tot)*100}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-danger">Negative</span>
                  <span className="font-mono text-dim">{Math.round((neg/tot)*100)}%</span>
                </div>
                <div className="h-1.5 bg-frost rounded-full overflow-hidden">
                  <div className="h-full bg-danger rounded-full" style={{ width: `${(neg/tot)*100}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Top positive themes */}
          <div className="bg-steel border border-frost rounded-xl p-5">
            <p className="text-[11px] font-mono text-dim uppercase tracking-widest mb-3">Top Praise</p>
            <div className="flex flex-wrap gap-2">
              {posTopics.length ? posTopics.map(([t]) => (
                <Badge key={t} label={t} variant="positive" />
              )) : <p className="text-xs text-dim">No data yet</p>}
            </div>
          </div>

          {/* Top complaints */}
          <div className="bg-steel border border-frost rounded-xl p-5">
            <p className="text-[11px] font-mono text-dim uppercase tracking-widest mb-3">Top Complaints</p>
            <div className="flex flex-wrap gap-2">
              {negTopics.length ? negTopics.map(([t]) => (
                <Badge key={t} label={t} variant="negative" />
              )) : <p className="text-xs text-dim">No data yet</p>}
            </div>
          </div>
        </div>

        {/* Right column: issues */}
        <div className="lg:col-span-2">
          <div className="bg-steel border border-frost rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-frost flex items-center justify-between">
              <p className="text-[11px] font-mono text-dim uppercase tracking-widest">Issue Intelligence</p>
              <p className="text-xs text-dim">{issues.length} issues found</p>
            </div>

            {issues.length === 0 ? (
              <Empty message="No issues detected yet. Run the issue intelligence workflow." />
            ) : (
              <div className="divide-y divide-frost/40">
                {issues.map(issue => {
                  const key     = issue.issue_name
                  const expanded = expandedIssue === key
                  const quotes  = Array.isArray(issue.supporting_quotes)
                    ? issue.supporting_quotes
                    : (typeof issue.supporting_quotes === 'string'
                        ? JSON.parse(issue.supporting_quotes || '[]')
                        : [])
                  return (
                    <div key={key}>
                      <button
                        onClick={() => setExpandedIssue(expanded ? null : key)}
                        className="w-full px-5 py-4 flex items-center gap-4 hover:bg-mist/40 transition-colors text-left"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <PriorityDot score={issue.priority_score} />
                            <span className="text-sm font-medium text-light">{issue.issue_name}</span>
                          </div>
                          <div className="flex gap-4 text-[11px] font-mono text-dim">
                            <span>Freq: <span className="text-light">{issue.frequency}</span></span>
                            <span>Sev: <span className="text-light">{issue.severity}</span></span>
                            <span>Score: <span className="text-warn">{issue.priority_score}</span></span>
                            <span>Impact: <span className="text-light">{issue.business_impact}</span></span>
                          </div>
                        </div>
                        {expanded ? <ChevronUp size={14} className="text-dim shrink-0" />
                                  : <ChevronDown size={14} className="text-dim shrink-0" />}
                      </button>

                      {expanded && (
                        <div className="px-5 pb-4 bg-ink/40">
                          {issue.root_cause_hypothesis && (
                            <p className="text-xs text-dim mb-3">
                              <span className="text-warn font-mono">Root cause: </span>
                              {issue.root_cause_hypothesis}
                            </p>
                          )}
                          {quotes.length > 0 && (
                            <div className="space-y-2">
                              <p className="text-[10px] font-mono text-dim uppercase tracking-widest">Customer Evidence</p>
                              {quotes.slice(0, 3).map((q: string, i: number) => (
                                <div key={i} className="flex gap-2 bg-steel rounded-lg px-3 py-2">
                                  <Quote size={12} className="text-glow shrink-0 mt-0.5" />
                                  <p className="text-xs text-light italic leading-relaxed">{q}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent reviews */}
      <div className="mt-6 bg-steel border border-frost rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-frost">
          <p className="text-[11px] font-mono text-dim uppercase tracking-widest">Recent Reviews</p>
        </div>
        {reviews.slice(0, 5).map(r => {
          const ra = analysis.find(a => a.review_id === r.review_id)
          return (
            <div key={r.review_id} className="px-5 py-4 border-b border-frost/40 last:border-0">
              <div className="flex items-start justify-between gap-4 mb-1">
                <p className="text-sm font-medium text-light">{r.review_title || 'Untitled'}</p>
                <div className="flex items-center gap-2 shrink-0">
                  {ra && <Badge label={ra.sentiment} variant={ra.sentiment as 'positive' | 'negative' | 'neutral'} />}
                  <Stars rating={r.rating ?? 0} />
                </div>
              </div>
              <p className="text-xs text-dim leading-relaxed line-clamp-2">{r.review_text}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
