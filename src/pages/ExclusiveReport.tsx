import { useState } from 'react'
import { Send, AlertCircle, CheckCircle } from 'lucide-react'
import { PageHeader, Spinner, Empty } from '../components/ui'
import type { ExclusiveReportData } from '../types'

export default function ExclusiveReport() {
  const [asin, setAsin] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [report, setReport] = useState<ExclusiveReportData | null>(null)

  const cleanTemplateString = (str: unknown): string => {
    if (!str) return ''
    if (typeof str !== 'string') return String(str)
    
    // Remove n8n/handlebars template expressions
    let cleaned = str
      .replace(/\{\{[^}]*\}\}/g, '') // Remove {{ ... }}
      .replace(/\|[^}]*/g, '')       // Remove | filters and everything after
      .trim()
    
    // Clean up resulting whitespace
    cleaned = cleaned.replace(/\s+/g, ' ').trim()
    
    return cleaned
  }

  const handleGenerateReport = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!asin.trim()) {
      setError('Please enter a product ASIN')
      return
    }

    setLoading(true)
    setError(null)
    setReport(null)

    try {
      const response = await fetch(
        'https://raghu1811.app.n8n.cloud/webhook-test/report generation',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ asin: asin.trim() }),
        }
      )

      if (!response.ok) throw new Error('Failed to generate report')
      
      let rawData = await response.json()
      
      console.log('Raw response:', rawData)
      
      // Handle nested response structure from n8n
      let reportData = rawData
      
      // If wrapped in { html: "..." }
      if (rawData.html && typeof rawData.html === 'string') {
        try {
          reportData = JSON.parse(rawData.html)
        } catch {
          // If html is not JSON, use rawData as is
        }
      }
      
      // Handle array response
      if (Array.isArray(reportData)) {
        reportData = reportData[0] || {}
      }
      
      console.log('Parsed report data:', reportData)
      
      // Clean all template strings
      const cleanedReport: ExclusiveReportData = {
        executive_summary: cleanTemplateString(reportData.executive_summary),
        health_assessment: cleanTemplateString(reportData.health_assessment),
        customer_sentiment: cleanTemplateString(reportData.customer_sentiment),
        key_strengths: Array.isArray(reportData.key_strengths) 
          ? reportData.key_strengths
              .map((s: unknown) => cleanTemplateString(s))
              .filter((s: string) => s.length > 0)
          : [],
        major_customer_pain_points: Array.isArray(reportData.major_customer_pain_points)
          ? reportData.major_customer_pain_points
              .map((p: unknown) => cleanTemplateString(p))
              .filter((p: string) => p.length > 0)
          : [],
        business_risks: Array.isArray(reportData.business_risks)
          ? reportData.business_risks
              .map((r: unknown) => cleanTemplateString(r))
              .filter((r: string) => r.length > 0)
          : [],
        recommended_actions: Array.isArray(reportData.recommended_actions)
          ? reportData.recommended_actions
              .map((a: unknown) => cleanTemplateString(a))
              .filter((a: string) => a.length > 0)
          : [],
        conclusion: cleanTemplateString(reportData.conclusion),
        generated_at: reportData.generated_at || new Date().toISOString()
      }
      
      console.log('Cleaned report:', cleanedReport)
      setReport(cleanedReport)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setReport(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <PageHeader
        title="Exclusive Report Generation"
        sub="Generate comprehensive product intelligence reports"
      />

      {/* Input Section */}
      <div className="bg-steel border border-frost rounded-xl p-6 mb-8">
        <form onSubmit={handleGenerateReport} className="flex gap-3">
          <input
            type="text"
            placeholder="Enter Product ASIN"
            value={asin}
            onChange={(e) => setAsin(e.target.value)}
            className="flex-1 bg-ink border border-frost rounded-lg px-4 py-2.5 text-light placeholder-dim text-sm focus:outline-none focus:ring-2 focus:ring-glow/50 transition-all"
          />
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 bg-glow hover:bg-glow/90 disabled:bg-glow/50 text-ink font-medium rounded-lg transition-all"
          >
            <Send size={16} />
            Generate
          </button>
        </form>

        {error && (
          <div className="mt-4 flex items-start gap-3 p-3 bg-danger/10 border border-danger/30 rounded-lg">
            <AlertCircle size={14} className="text-danger shrink-0 mt-0.5" />
            <p className="text-xs text-danger">{error}</p>
          </div>
        )}
      </div>

      {/* Loading State */}
      {loading && <Spinner />}

      {/* Report Display */}
      {report && (
        <div className="space-y-5">
          {/* Executive Summary */}
          {report.executive_summary && (
            <div className="bg-steel border border-frost rounded-xl p-6">
              <h3 className="text-[11px] font-mono text-glow uppercase tracking-widest mb-3">
                Executive Summary
              </h3>
              <p className="text-sm text-light leading-relaxed">
                {report.executive_summary}
              </p>
            </div>
          )}

          {/* Health Assessment */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {report.health_assessment && (
              <div className="bg-steel border border-frost rounded-xl p-6 h-full">
                <h3 className="text-[11px] font-mono text-glow uppercase tracking-widest mb-3">
                  Health Assessment
                </h3>
                <p className="text-sm text-light leading-relaxed">
                  {report.health_assessment}
                </p>
              </div>
            )}

            {report.customer_sentiment && (
              <div className="bg-steel border border-frost rounded-xl p-6 h-full">
                <h3 className="text-[11px] font-mono text-glow uppercase tracking-widest mb-3">
                  Customer Sentiment
                </h3>
                <p className="text-sm text-light leading-relaxed">
                  {report.customer_sentiment}
                </p>
              </div>
            )}
          </div>

          {/* Key Strengths */}
          {report.key_strengths && report.key_strengths.length > 0 && (
            <div className="bg-steel border border-frost rounded-xl p-6">
              <h3 className="text-[11px] font-mono text-acid uppercase tracking-widest mb-4">
                Key Strengths
              </h3>
              <ul className="space-y-2">
                {report.key_strengths.map((strength, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle size={14} className="text-acid shrink-0 mt-0.5" />
                    <span className="text-sm text-light">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Major Customer Pain Points */}
          {report.major_customer_pain_points && report.major_customer_pain_points.length > 0 && (
            <div className="bg-steel border border-frost rounded-xl p-6">
              <h3 className="text-[11px] font-mono text-danger uppercase tracking-widest mb-4">
                Major Customer Pain Points
              </h3>
              <ul className="space-y-2">
                {report.major_customer_pain_points.map((point, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <AlertCircle size={14} className="text-danger shrink-0 mt-0.5" />
                    <span className="text-sm text-light">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Business Risks */}
          {report.business_risks && report.business_risks.length > 0 && (
            <div className="bg-steel border border-frost rounded-xl p-6">
              <h3 className="text-[11px] font-mono text-warn uppercase tracking-widest mb-4">
                Business Risks
              </h3>
              <ul className="space-y-2">
                {report.business_risks.map((risk, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <AlertCircle size={14} className="text-warn shrink-0 mt-0.5" />
                    <span className="text-sm text-light">{risk}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommended Actions */}
          {report.recommended_actions && report.recommended_actions.length > 0 && (
            <div className="bg-steel border border-frost rounded-xl p-6">
              <h3 className="text-[11px] font-mono text-glow uppercase tracking-widest mb-4">
                Recommended Actions
              </h3>
              <ol className="space-y-2">
                {report.recommended_actions.map((action, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="text-xs font-mono text-glow shrink-0 mt-0.5">
                      {i + 1}.
                    </span>
                    <span className="text-sm text-light">{action}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Conclusion */}
          {report.conclusion && (
            <div className="bg-steel border border-frost rounded-xl p-6">
              <h3 className="text-[11px] font-mono text-glow uppercase tracking-widest mb-3">
                Conclusion
              </h3>
              <p className="text-sm text-light leading-relaxed">
                {report.conclusion}
              </p>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <p className="text-[11px] font-mono text-dim">
              Generated: {report.generated_at ? new Date(report.generated_at).toLocaleString() : 'N/A'}
            </p>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && !report && !error && (
        <Empty message="Enter a product ASIN and generate an exclusive report" />
      )}
    </div>
  )
}
