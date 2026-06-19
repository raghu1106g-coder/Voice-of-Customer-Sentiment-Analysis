import { useState, useEffect } from 'react'
import { supabase } from '../services/supabase'
import type {
  Review, ReviewAnalysis, IssueIntelligence,
  ProductSummary, DashboardStats
} from '../types'

// ── Dashboard stats ───────────────────────────────────────────────────
export function useDashboardStats() {
  const [data, setData]       = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const [{ data: reviews }, { data: analysis }, { data: issues }] =
          await Promise.all([
            supabase.from('reviews').select('rating, product_asin'),
            supabase.from('review_analysis').select('sentiment'),
            supabase.from('issue_intelligence').select('priority_score'),
          ])

        const total     = reviews?.length ?? 0
        const products  = new Set(reviews?.map(r => r.product_asin) ?? []).size
        const avgRating = total ? (reviews!.reduce((s, r) => s + (r.rating ?? 0), 0) / total) : 0

        const pos = analysis?.filter(a => a.sentiment === 'positive').length ?? 0
        const neg = analysis?.filter(a => a.sentiment === 'negative').length ?? 0
        const tot = analysis?.length ?? 1

        const critical = issues?.filter(i => (i.priority_score ?? 0) >= 15).length ?? 0

        setData({
          total_reviews:    total,
          products_tracked: products,
          avg_rating:       Math.round(avgRating * 10) / 10,
          positive_pct:     Math.round((pos / tot) * 100),
          negative_pct:     Math.round((neg / tot) * 100),
          critical_issues:  critical,
        })
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'Failed to load stats')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return { data, loading, error }
}

// ── Rating distribution ───────────────────────────────────────────────
export function useRatingDistribution() {
  const [data, setData]       = useState<{ star: string; count: number }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('reviews').select('rating').then(({ data: rows }) => {
      const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
      rows?.forEach(r => { if (r.rating) counts[r.rating] = (counts[r.rating] ?? 0) + 1 })
      setData([1,2,3,4,5].map(s => ({ star: `${s}★`, count: counts[s] })))
      setLoading(false)
    })
  }, [])

  return { data, loading }
}

// ── Sentiment distribution ────────────────────────────────────────────
export function useSentimentDistribution() {
  const [data, setData]       = useState<{ name: string; value: number; fill: string }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('review_analysis').select('sentiment').then(({ data: rows }) => {
      const pos = rows?.filter(r => r.sentiment === 'positive').length ?? 0
      const neg = rows?.filter(r => r.sentiment === 'negative').length ?? 0
      const neu = rows?.filter(r => r.sentiment === 'neutral').length  ?? 0
      setData([
        { name: 'Positive', value: pos, fill: '#3fb950' },
        { name: 'Neutral',  value: neu, fill: '#6e7681' },
        { name: 'Negative', value: neg, fill: '#f85149' },
      ])
      setLoading(false)
    })
  }, [])

  return { data, loading }
}

// ── Reviews over time ─────────────────────────────────────────────────
export function useReviewsOverTime() {
  const [data, setData]       = useState<{ date: string; count: number }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('reviews').select('review_date').then(({ data: rows }) => {
      const monthly: Record<string, number> = {}
      rows?.forEach(r => {
        if (!r.review_date) return
        const month = r.review_date.slice(0, 7)
        monthly[month] = (monthly[month] ?? 0) + 1
      })
      const sorted = Object.entries(monthly)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-12)
        .map(([date, count]) => ({ date, count }))
      setData(sorted)
      setLoading(false)
    })
  }, [])

  return { data, loading }
}

// ── Product list ──────────────────────────────────────────────────────
export function useProducts() {
  const [data, setData]       = useState<ProductSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const [{ data: reviews }, { data: analysis }, { data: issues }] =
          await Promise.all([
            supabase.from('reviews').select('product_asin, rating'),
            supabase.from('review_analysis').select('product_asin, sentiment'),
            supabase.from('issue_intelligence').select('product_asin, priority_score'),
          ])

        const asinSet = new Set(reviews?.map(r => r.product_asin) ?? [])
        const products: ProductSummary[] = []

        asinSet.forEach(asin => {
          const rev  = reviews?.filter(r => r.product_asin === asin) ?? []
          const ana  = analysis?.filter(a => a.product_asin === asin) ?? []
          const iss  = issues?.filter(i => i.product_asin === asin) ?? []
          const pos  = ana.filter(a => a.sentiment === 'positive').length
          const neg  = ana.filter(a => a.sentiment === 'negative').length
          const tot  = ana.length || 1
          const avg  = rev.length ? rev.reduce((s, r) => s + (r.rating ?? 0), 0) / rev.length : 0
          const pSum = iss.reduce((s, i) => s + (i.priority_score ?? 0), 0)
          const health = Math.max(0, Math.min(100, Math.round(100 - pSum / 10)))
          const dom    = pos >= neg ? 'Positive' : 'Negative'

          products.push({
            asin,
            review_count:  rev.length,
            avg_rating:    Math.round(avg * 10) / 10,
            issue_count:   iss.length,
            sentiment:     dom,
            health_score:  health,
            positive_pct:  Math.round((pos / tot) * 100),
            negative_pct:  Math.round((neg / tot) * 100),
          })
        })

        setData(products.sort((a, b) => b.review_count - a.review_count))
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'Failed to load products')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return { data, loading, error }
}

// ── Single product detail ─────────────────────────────────────────────
export function useProductDetail(asin: string) {
  const [reviews,  setReviews]  = useState<Review[]>([])
  const [analysis, setAnalysis] = useState<ReviewAnalysis[]>([])
  const [issues,   setIssues]   = useState<IssueIntelligence[]>([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState<string | null>(null)

  useEffect(() => {
    if (!asin) return
    async function load() {
      try {
        const [{ data: r }, { data: a }, { data: i }] = await Promise.all([
          supabase.from('reviews').select('*').eq('product_asin', asin).limit(100),
          supabase.from('review_analysis').select('*').eq('product_asin', asin),
          supabase.from('issue_intelligence').select('*').eq('product_asin', asin)
            .order('priority_score', { ascending: false }),
        ])
        setReviews(r ?? [])
        setAnalysis(a ?? [])
        setIssues(i ?? [])
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'Failed to load product')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [asin])

  return { reviews, analysis, issues, loading, error }
}

// ── Issue intelligence ────────────────────────────────────────────────
export function useIssues(asin?: string) {
  const [data, setData]       = useState<IssueIntelligence[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let q = supabase.from('issue_intelligence').select('*')
      .order('priority_score', { ascending: false })
    if (asin) q = q.eq('product_asin', asin)
    q.then(({ data: rows }) => {
      setData(rows ?? [])
      setLoading(false)
    })
  }, [asin])

  return { data, loading }
}

// ── Sentiment analysis list ───────────────────────────────────────────
export function useSentimentList(filter: 'all' | 'positive' | 'negative' | 'neutral') {
  const [data, setData]       = useState<ReviewAnalysis[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let q = supabase.from('review_analysis').select('*')
      .order('analyzed_at', { ascending: false }).limit(100)
    if (filter !== 'all') q = q.eq('sentiment', filter)
    q.then(({ data: rows }) => {
      setData(rows ?? [])
      setLoading(false)
    })
  }, [filter])

  return { data, loading }
}
