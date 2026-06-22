import { createClient } from '@supabase/supabase-js'

// ── Replace these with your actual Supabase project URL and anon key ──
const SUPABASE_URL  = 'https://grgyufrevkwzaaznozdm.supabase.co'
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdyZ3l1ZnJldmt3emFhem5vemRtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE2MDA1ODIsImV4cCI6MjA5NzE3NjU4Mn0.7Mp1CxO6W0LylVLOMKsM-bloW4JK-WptJJfbdIWZPxs'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON)

// ── n8n Semantic Search Webhook ──────────────────────────────────────
// Replace with your actual n8n webhook URL
export const SEMANTIC_SEARCH_WEBHOOK = 'https://raghu1811.app.n8n.cloud/webhook-test/semantic-search'