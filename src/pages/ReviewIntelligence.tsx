import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Send, AlertCircle, Sparkles, History, MessageSquareText } from 'lucide-react'
import { PageHeader, Spinner, Empty, Badge } from '../components/ui'
import DashboardView from '../components/DashboardView'

type TabKey = 'analyze' | 'history' | 'ask'

type DashboardPayload = Record<string, any>

const WF1_URL = import.meta.env.VITE_WF1_URL || import.meta.env.VITE_WF2_URL || 'https://raghu1811.app.n8n.cloud/webhook/classify-input'
const WF5_URL = import.meta.env.VITE_WF5_URL || 'https://raghu1811.app.n8n.cloud/webhook/generate-dashboard'
const WF6_URL = import.meta.env.VITE_WF6_URL || 'https://raghu1811.app.n8n.cloud/webhook/history'
const WF8_URL = import.meta.env.VITE_WF8_URL || 'https://raghu1811.app.n8n.cloud/webhook/semantic-search'

async function parseResponseBody(response: Response) {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function extractDashboard(payload: unknown) {
  if (!payload || typeof payload !== 'object') return null
  const obj = payload as Record<string, any>

  if (obj.dashboard && typeof obj.dashboard === 'object') return obj.dashboard
  if (obj.data?.dashboard && typeof obj.data.dashboard === 'object') return obj.data.dashboard
  if (obj.result?.dashboard && typeof obj.result.dashboard === 'object') return obj.result.dashboard
  if (obj.response?.dashboard && typeof obj.response.dashboard === 'object') return obj.response.dashboard
  if (obj.data && typeof obj.data === 'object' && !Array.isArray(obj.data)) return obj.data
  if (obj.result && typeof obj.result === 'object' && !Array.isArray(obj.result)) return obj.result

  return null
}

function extractArray(payload: unknown) {
  if (Array.isArray(payload)) return payload
  if (!payload || typeof payload !== 'object') return []
  const obj = payload as Record<string, any>
  if (Array.isArray(obj.results)) return obj.results
  if (Array.isArray(obj.data)) return obj.data
  if (Array.isArray(obj.items)) return obj.items
  if (Array.isArray(obj.history)) return obj.history
  if (Array.isArray(obj.response)) return obj.response
  return []
}

export default function ReviewIntelligence() {
  const [activeTab, setActiveTab] = useState<TabKey>('analyze')
  const [analyzeInput, setAnalyzeInput] = useState('')
  const [askInput, setAskInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingStage, setLoadingStage] = useState('Checking cache')
  const [error, setError] = useState<string | null>(null)
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null)
  const [historyItems, setHistoryItems] = useState<any[]>([])
  const [askResults, setAskResults] = useState<any[]>([])

  const tabs = useMemo(() => [
    { key: 'analyze' as const, label: 'Analyze', icon: Sparkles },
    { key: 'history' as const, label: 'History', icon: History },
    { key: 'ask' as const, label: 'Ask AI', icon: MessageSquareText },
  ], [])

  useEffect(() => {
    if (activeTab !== 'history') return
    void fetchHistory()
  }, [activeTab])

  useEffect(() => {
    if (!loading || activeTab !== 'analyze') return
    const stages = ['Checking cache', 'Scraping', 'Analyzing']
    let index = 0
    const interval = window.setInterval(() => {
      index = (index + 1) % stages.length
      setLoadingStage(stages[index])
    }, 900)
    return () => window.clearInterval(interval)
  }, [loading, activeTab])

  async function fetchHistory() {
    setLoading(true)
    setError(null)
    setLoadingStage('Loading history')

    try {
      const response = await fetch(WF6_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })

      const payload = await parseResponseBody(response)
      if (!response.ok || (typeof payload === 'object' && payload && (payload as any).success === false)) {
        throw new Error(typeof payload === 'string' ? payload : (payload as any)?.message || 'Unable to load history.')
      }

      setHistoryItems(extractArray(payload))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load history.')
    } finally {
      setLoading(false)
      setLoadingStage('Checking cache')
    }
  }

  async function handleAnalyzeSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!analyzeInput.trim()) {
      setError('Please enter a product URL or product name.')
      return
    }

    setLoading(true)
    setError(null)
    setDashboard(null)
    setLoadingStage('Checking cache')

    try {
      const response = await fetch(WF1_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ normalized_query: analyzeInput.trim() }),
      })

      const payload = await parseResponseBody(response)
      if (!response.ok || (typeof payload === 'object' && payload && (payload as any).success === false)) {
        throw new Error(typeof payload === 'string' ? payload : (payload as any)?.message || 'Analysis failed.')
      }

      const nextDashboard = extractDashboard(payload)
      if (!nextDashboard) {
        throw new Error('No dashboard data was returned from the workflow.')
      }

      setDashboard(nextDashboard)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed.')
    } finally {
      setLoading(false)
      setLoadingStage('Checking cache')
    }
  }

  async function handleHistoryCardClick(item: any) {
    const jobId = item?.job_id || item?.jobId || item?.id
    if (!jobId) {
      setError('This history item does not contain a dashboard job id.')
      return
    }

    setLoading(true)
    setError(null)
    setLoadingStage('Checking cache')

    try {
      const response = await fetch(WF5_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job_id: jobId }),
      })

      const payload = await parseResponseBody(response)
      if (!response.ok || (typeof payload === 'object' && payload && (payload as any).success === false)) {
        throw new Error(typeof payload === 'string' ? payload : (payload as any)?.message || 'Unable to load dashboard.')
      }

      const nextDashboard = extractDashboard(payload)
      if (!nextDashboard) {
        throw new Error('No dashboard data was returned for this history item.')
      }

      setDashboard(nextDashboard)
      setActiveTab('analyze')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard.')
    } finally {
      setLoading(false)
      setLoadingStage('Checking cache')
    }
  }

  async function handleAskSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!askInput.trim()) {
      setError('Please enter a question to search reviews.')
      return
    }

    setLoading(true)
    setError(null)
    setDashboard(null)
    setLoadingStage('Checking cache')

    try {
      const response = await fetch(WF8_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: askInput.trim() }),
      })

      const payload = await parseResponseBody(response)
      if (!response.ok || (typeof payload === 'object' && payload && (payload as any).success === false)) {
        throw new Error(typeof payload === 'string' ? payload : (payload as any)?.message || 'Search failed.')
      }

      setAskResults(extractArray(payload))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed.')
    } finally {
      setLoading(false)
      setLoadingStage('Checking cache')
    }
  }

  async function openDashboardFromResult(item: any) {
    const candidateDashboard = item?.dashboard || item?.result?.dashboard || item?.data?.dashboard || null
    if (candidateDashboard) {
      setDashboard(candidateDashboard)
      setActiveTab('analyze')
      return
    }

    const jobId = item?.job_id || item?.jobId || item?.id
    if (!jobId) {
      setError('This result does not contain dashboard data or a job id.')
      return
    }

    setLoading(true)
    setError(null)
    setLoadingStage('Checking cache')

    try {
      const response = await fetch(WF5_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job_id: jobId }),
      })

      const payload = await parseResponseBody(response)
      if (!response.ok || (typeof payload === 'object' && payload && (payload as any).success === false)) {
        throw new Error(typeof payload === 'string' ? payload : (payload as any)?.message || 'Unable to load dashboard.')
      }

      const nextDashboard = extractDashboard(payload)
      if (!nextDashboard) {
        throw new Error('No dashboard data was returned for this result.')
      }

      setDashboard(nextDashboard)
      setActiveTab('analyze')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard.')
    } finally {
      setLoading(false)
      setLoadingStage('Checking cache')
    }
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <PageHeader
        title="Review Intelligence"
        sub="Analyze products, revisit prior runs, and ask AI about review insights"
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-all ${
              activeTab === key
                ? 'border-glow bg-mist text-white'
                : 'border-frost bg-steel text-dim hover:text-light'
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-5 flex items-start gap-3 rounded-lg border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="mb-6 rounded-xl border border-frost bg-steel p-6">
          <div className="flex items-center gap-3">
            <Spinner />
            <p className="text-sm text-light">{loadingStage}</p>
          </div>
        </div>
      )}

      {activeTab === 'analyze' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-frost bg-steel p-6">
            <form onSubmit={handleAnalyzeSubmit} className="flex flex-col gap-3 md:flex-row">
              <input
                value={analyzeInput}
                onChange={(e) => setAnalyzeInput(e.target.value)}
                placeholder="Enter product URL or product name"
                className="flex-1 rounded-lg border border-frost bg-ink px-4 py-2.5 text-sm text-light placeholder-dim focus:outline-none focus:ring-2 focus:ring-glow/50"
              />
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-lg bg-glow px-5 py-2.5 text-sm font-medium text-ink transition-all hover:bg-glow/90 disabled:opacity-60"
              >
                <Send size={15} />
                Submit
              </button>
            </form>
          </div>

          {!loading && (
            dashboard ? (
              <DashboardView dashboard={dashboard} title="Analysis Dashboard" subtitle="Generated from the selected workflow result" />
            ) : (
              <Empty message="Submit a product URL or name to generate a dashboard." />
            )
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="space-y-5">
          {!loading && historyItems.length === 0 ? (
            <Empty message="No history items found yet." />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {historyItems.map((item, index) => (
                <button
                  key={item?.job_id || item?.jobId || item?.id || index}
                  onClick={() => handleHistoryCardClick(item)}
                  className="rounded-xl border border-frost bg-steel p-5 text-left transition-all hover:border-glow hover:bg-mist/20"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-light">{item?.name || item?.product_name || item?.entity_name || 'History item'}</p>
                    <Badge label={item?.entity_type || 'Item'} variant="default" />
                  </div>
                  <p className="mt-3 text-sm text-dim">Score: {item?.score ?? 'N/A'}</p>
                  <p className="mt-1 text-sm text-dim">Date: {item?.date || item?.created_at || 'N/A'}</p>
                  <p className="mt-1 text-[11px] font-mono uppercase tracking-widest text-glow">Open dashboard</p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'ask' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-frost bg-steel p-6">
            <form onSubmit={handleAskSubmit} className="flex flex-col gap-3 md:flex-row">
              <input
                value={askInput}
                onChange={(e) => setAskInput(e.target.value)}
                placeholder="Ask a question about products, complaints, or features"
                className="flex-1 rounded-lg border border-frost bg-ink px-4 py-2.5 text-sm text-light placeholder-dim focus:outline-none focus:ring-2 focus:ring-glow/50"
              />
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-lg bg-glow px-5 py-2.5 text-sm font-medium text-ink transition-all hover:bg-glow/90 disabled:opacity-60"
              >
                <Send size={15} />
                Submit
              </button>
            </form>
          </div>

          {!loading && askResults.length === 0 ? (
            <Empty message="Ask a question to surface relevant review snippets." />
          ) : (
            <div className="space-y-3">
              {askResults.map((item, index) => (
                <div key={index} className="rounded-xl border border-frost bg-steel p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-mono uppercase tracking-widest text-dim">Rank {item?.rank || index + 1}</p>
                      <p className="mt-2 text-sm text-light">“{item?.snippet || item?.review_text || item?.text || 'No snippet available'}”</p>
                    </div>
                    <button
                      onClick={() => openDashboardFromResult(item)}
                      className="text-sm font-medium text-glow hover:text-glow/80"
                    >
                      View Dashboard
                    </button>
                  </div>
                  <p className="mt-3 text-[11px] font-mono uppercase tracking-widest text-glow">
                    {item?.product_name || item?.company_name || item?.source || 'Source unavailable'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
