import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid
} from 'recharts'
import { KpiCard, SectionHeader, Spinner } from '../components/ui'
import {
  useDashboardStats, useRatingDistribution,
  useSentimentDistribution, useReviewsOverTime
} from '../hooks/useData'

const TOOLTIP_STYLE = {
  backgroundColor: '#21262d',
  border: '1px solid #30363d',
  borderRadius: 8,
  color: '#c9d1d9',
  fontSize: 12,
  fontFamily: 'JetBrains Mono',
}

export default function Dashboard() {
  const { data: stats, loading: sl } = useDashboardStats()
  const { data: ratings }            = useRatingDistribution()
  const { data: sentiments }         = useSentimentDistribution()
  const { data: timeline }           = useReviewsOverTime()

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <p className="text-[11px] font-mono text-dim uppercase tracking-widest mb-1">Overview</p>
        <h1 className="font-display font-semibold text-2xl text-white tracking-tight">
          Executive Dashboard
        </h1>
        <p className="text-sm text-dim mt-1">Real-time customer intelligence across all products</p>
      </div>

      {/* KPIs */}
      {sl ? <Spinner /> : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-10">
          <KpiCard label="Total Reviews"    value={stats?.total_reviews ?? 0}        accent="default" />
          <KpiCard label="Products"         value={stats?.products_tracked ?? 0}     accent="blue"    />
          <KpiCard label="Avg Rating"       value={`${stats?.avg_rating ?? 0}★`}     accent="yellow"  />
          <KpiCard label="Positive"         value={`${stats?.positive_pct ?? 0}%`}   accent="green"   />
          <KpiCard label="Negative"         value={`${stats?.negative_pct ?? 0}%`}   accent="red"     />
          <KpiCard label="Critical Issues"  value={stats?.critical_issues ?? 0}      accent="red"     />
        </div>
      )}

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        {/* Sentiment Pie */}
        <div className="bg-steel border border-frost rounded-xl p-5">
          <SectionHeader title="Sentiment Split" sub="AI-classified review tone" />
          <div className="h-44">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={sentiments} dataKey="value" cx="50%" cy="50%"
                  innerRadius={50} outerRadius={72} paddingAngle={3}>
                  {sentiments.map((s, i) => <Cell key={i} fill={s.fill} />)}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [`${v} reviews`, '']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 mt-2 justify-center">
            {sentiments.map(s => (
              <div key={s.name} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ background: s.fill }} />
                <span className="text-[11px] text-dim">{s.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Rating Bar */}
        <div className="bg-steel border border-frost rounded-xl p-5">
          <SectionHeader title="Rating Distribution" sub="1–5 star breakdown" />
          <div className="h-48">
            <ResponsiveContainer>
              <BarChart data={ratings} barSize={28}>
                <XAxis dataKey="star" tick={{ fill: '#6e7681', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6e7681', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="count" fill="#2f57f0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Timeline Line */}
        <div className="bg-steel border border-frost rounded-xl p-5">
          <SectionHeader title="Reviews Over Time" sub="Monthly volume (last 12 months)" />
          <div className="h-48">
            <ResponsiveContainer>
              <LineChart data={timeline}>
                <CartesianGrid stroke="#21262d" strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fill: '#6e7681', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6e7681', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Line type="monotone" dataKey="count" stroke="#58a6ff" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
