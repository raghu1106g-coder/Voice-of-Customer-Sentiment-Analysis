export interface Review {
  review_id: string
  product_asin: string
  review_title: string
  review_text: string
  rating: number
  review_date: string
  verified_purchase: boolean
  country: string
  review_length?: number
  embedding_generated?: boolean
  analyzed?: boolean
}

export interface ReviewAnalysis {
  id?: string
  review_id: string
  product_asin: string
  sentiment: 'positive' | 'negative' | 'neutral'
  summary: string
  key_topics: string[]
  analyzed_at?: string
}

export interface ReviewEmbedding {
  review_id: string
  product_asin: string
  embedding: number[]
}

export interface IssueIntelligence {
  id?: string
  product_asin: string
  issue_name: string
  frequency: number
  severity: number
  priority_score: number
  business_impact: string
  root_cause_hypothesis?: string
  supporting_quotes?: string[]
}

export interface ProductSummary {
  asin: string
  review_count: number
  avg_rating: number
  issue_count: number
  sentiment: string
  health_score: number
  positive_pct: number
  negative_pct: number
}

export interface SemanticSearchResult {
  review_id: string
  product_asin: string
  review_title: string
  review_text: string
  rating: number
  similarity: number
}

export interface SemanticSearchAnalysis {
  key_issues?: {
    positives?: string[]
    negatives_or_mixed?: string[]
    negatives?: string[]
    [key: string]: any
  } | string[]
  positives?: string[]
  negatives?: string[]
  sentiment?: string
  summary?: string
  [key: string]: any
}

export interface DashboardStats {
  total_reviews: number
  products_tracked: number
  avg_rating: number
  positive_pct: number
  negative_pct: number
  critical_issues: number
}

export interface ExclusiveReportData {
  executive_summary: string
  health_assessment: string
  customer_sentiment: string
  key_strengths: string[]
  major_customer_pain_points: string[]
  business_risks: string[]
  recommended_actions: string[]
  conclusion: string
  generated_at?: string
}
