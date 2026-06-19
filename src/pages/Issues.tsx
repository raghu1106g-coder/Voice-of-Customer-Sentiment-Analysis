import { useState } from 'react'
import { ChevronDown, ChevronUp, Quote, AlertTriangle } from 'lucide-react'
import { PageHeader, PriorityDot, Badge, Spinner, Empty } from '../components/ui'
import { useIssues } from '../hooks/useData'
import type { IssueIntelligence } from '../types'

function severityColor(sev: number): string {
  if (sev >= 4) return 'bg-danger'
  if (sev >= 3) return 'bg-warn'
  return 'bg-acid'
}

function freqBar(freq: number, max: number) {
  const pct = Math.round((freq / max) * 100)
  return (
    <div className="flex items-center gap-2 mt-1">
      <div className="w-24 h-1 bg-frost rounded-full overflow-hidden">
        <div className="h-full bg-glow/70 rounded-full" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[10px] font-mono text-dim">{freq}</span>
    </div>
  )
}

export default function Issues() {
  const { data: issues, loading } = useIssues()
  const [expanded, setExpanded]  = useState<string | null>(null)
  const [view, setView]          = useState<'table' | 'heatmap'>('table')

  const maxFreq = issues.reduce((m, i) => Math.max(m, i.frequency ?? 0), 1)

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <PageHeader
        title="Issue Intelligence Center"
        sub="AI-detected product issues ranked by business priority"
      >
        <div className="flex gap-1 bg-steel border border-frost rounded-lg p-1">
          {['table', 'heatmap'].map(v => (
            <button
              key={v}
              onClick={() => setView(v as 'table' | 'heatmap')}
              className={`px-3 py-1 rounded text-xs font-medium capitalize transition-all ${
                view === v ? 'bg-mist text-white' : 'text-dim hover:text-light'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </PageHeader>

      {loading ? <Spinner /> : issues.length === 0 ? (
        <Empty message="No issues found. Run the issue intelligence workflow." />
      ) : view === 'heatmap' ? (
        <Heatmap issues={issues} />
      ) : (
        <div className="bg-steel border border-frost rounded-xl overflow-hidden">
          {/* Header */}
          <div className="grid grid-cols-[2.5fr_1fr_1fr_1fr_1.5fr_32px] gap-4 px-5 py-3 border-b border-frost">
            {['Issue', 'Frequency', 'Severity', 'Priority', 'Impact', ''].map(h => (
              <span key={h} className="text-[10px] font-mono text-dim uppercase tracking-widest">{h}</span>
            ))}
          </div>

          <div className="divide-y divide-frost/40">
            {issues.map(issue => {
              const key = issue.issue_name
              const open = expanded === key
              const quotes = parseQuotes(issue.supporting_quotes)
              return (
                <div key={key}>
                  <button
                    onClick={() => setExpanded(open ? null : key)}
                    className="w-full grid grid-cols-[2.5fr_1fr_1fr_1fr_1.5fr_32px] gap-4 px-5 py-4 text-left hover:bg-mist/40 transition-colors items-center"
                  >
                    <div>
                      <p className="text-sm font-medium text-light">{issue.issue_name}</p>
                      <span className="text-[10px] font-mono text-dim">{issue.product_asin}</span>
                    </div>
                    <div>{freqBar(issue.frequency, maxFreq)}</div>
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2 h-2 rounded-full ${severityColor(issue.severity)}`} />
                      <span className="text-sm text-light font-mono">{issue.severity}</span>
                    </div>
                    <PriorityDot score={issue.priority_score} />
                    <Badge
                      label={issue.business_impact}
                      variant={
                        issue.business_impact?.toLowerCase() === 'high' ? 'high'
                        : issue.business_impact?.toLowerCase() === 'medium' ? 'medium'
                        : 'low'
                      }
                    />
                    {open ? <ChevronUp size={13} className="text-dim" />
                           : <ChevronDown size={13} className="text-dim" />}
                  </button>

                  {open && (
                    <div className="px-5 pb-5 bg-ink/30">
                      {issue.root_cause_hypothesis && (
                        <div className="mb-4 flex items-start gap-2">
                          <AlertTriangle size={12} className="text-warn shrink-0 mt-0.5" />
                          <p className="text-xs text-dim">
                            <span className="text-warn font-mono">Root cause hypothesis: </span>
                            {issue.root_cause_hypothesis}
                          </p>
                        </div>
                      )}
                      {quotes.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-[10px] font-mono text-dim uppercase tracking-widest mb-2">
                            Supporting Evidence
                          </p>
                          {quotes.slice(0, 3).map((q, i) => (
                            <div key={i} className="flex gap-2 bg-steel rounded-lg px-3 py-2.5">
                              <Quote size={11} className="text-glow shrink-0 mt-0.5" />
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
        </div>
      )}
    </div>
  )
}

function parseQuotes(raw: unknown): string[] {
  if (!raw) return []
  if (Array.isArray(raw)) return raw as string[]
  if (typeof raw === 'string') {
    try { return JSON.parse(raw) } catch { return [] }
  }
  return []
}

function Heatmap({ issues }: { issues: IssueIntelligence[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {issues.map(issue => {
        const intensity = Math.min(issue.priority_score / 30, 1)
        const bg = intensity > 0.66 ? 'border-danger/50 bg-danger/10'
                 : intensity > 0.33 ? 'border-warn/50 bg-warn/10'
                 :                    'border-acid/30 bg-acid/5'
        return (
          <div key={issue.issue_name} className={`border rounded-xl p-4 ${bg}`}>
            <p className="text-xs font-medium text-light mb-3 leading-snug">
              {issue.issue_name}
            </p>
            <div className="flex justify-between text-[10px] font-mono text-dim">
              <span>Freq: <span className="text-light">{issue.frequency}</span></span>
              <span>Score: <span className="text-warn">{issue.priority_score}</span></span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
