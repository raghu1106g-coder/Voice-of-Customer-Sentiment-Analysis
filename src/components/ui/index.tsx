import clsx from 'clsx'

// ── KPI Card ─────────────────────────────────────────────────────────
interface KpiProps {
  label: string
  value: string | number
  sub?: string
  accent?: 'default' | 'green' | 'red' | 'yellow' | 'blue'
}

const accentMap = {
  default: 'text-white',
  green:   'text-acid',
  red:     'text-danger',
  yellow:  'text-warn',
  blue:    'text-glow',
}

export function KpiCard({ label, value, sub, accent = 'default' }: KpiProps) {
  return (
    <div className="bg-steel border border-frost rounded-xl p-5 flex flex-col gap-1">
      <span className="text-[11px] font-mono text-dim uppercase tracking-widest">{label}</span>
      <span className={clsx('text-3xl font-display font-semibold tracking-tight', accentMap[accent])}>
        {value}
      </span>
      {sub && <span className="text-xs text-dim">{sub}</span>}
    </div>
  )
}

// ── Section header ────────────────────────────────────────────────────
export function SectionHeader({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-5">
      <h2 className="font-display font-semibold text-lg text-white">{title}</h2>
      {sub && <p className="text-sm text-dim mt-0.5">{sub}</p>}
    </div>
  )
}

// ── Page header ───────────────────────────────────────────────────────
export function PageHeader({ title, sub, children }: {
  title: string; sub?: string; children?: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between mb-8">
      <div>
        <h1 className="font-display font-semibold text-2xl text-white tracking-tight">{title}</h1>
        {sub && <p className="text-sm text-dim mt-1">{sub}</p>}
      </div>
      {children}
    </div>
  )
}

// ── Badge ─────────────────────────────────────────────────────────────
type BadgeVariant = 'positive' | 'negative' | 'neutral' | 'high' | 'medium' | 'low' | 'default'

const badgeMap: Record<BadgeVariant, string> = {
  positive: 'bg-acid/10 text-acid border-acid/20',
  negative: 'bg-danger/10 text-danger border-danger/20',
  neutral:  'bg-frost text-dim border-frost',
  high:     'bg-danger/10 text-danger border-danger/20',
  medium:   'bg-warn/10 text-warn border-warn/20',
  low:      'bg-acid/10 text-acid border-acid/20',
  default:  'bg-frost text-light border-frost',
}

export function Badge({ label, variant = 'default' }: { label: string; variant?: BadgeVariant }) {
  return (
    <span className={clsx('text-[11px] font-mono border rounded-full px-2 py-0.5', badgeMap[variant])}>
      {label}
    </span>
  )
}

// ── Stars ─────────────────────────────────────────────────────────────
export function Stars({ rating }: { rating: number }) {
  return (
    <span className="font-mono text-xs text-warn tracking-tight">
      {'★'.repeat(Math.round(rating))}{'☆'.repeat(5 - Math.round(rating))}
      <span className="text-dim ml-1">{rating.toFixed(1)}</span>
    </span>
  )
}

// ── Spinner ───────────────────────────────────────────────────────────
export function Spinner() {
  return (
    <div className="flex items-center justify-center h-48">
      <div className="w-6 h-6 border-2 border-glow border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

// ── Empty state ───────────────────────────────────────────────────────
export function Empty({ message = 'No data found' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-48 text-dim">
      <p className="text-sm">{message}</p>
    </div>
  )
}

// ── Health bar ────────────────────────────────────────────────────────
export function HealthBar({ score }: { score: number }) {
  const color = score >= 70 ? 'bg-acid' : score >= 40 ? 'bg-warn' : 'bg-danger'
  return (
    <div className="flex items-center gap-2">
      <div className="w-20 h-1.5 bg-frost rounded-full overflow-hidden">
        <div className={clsx('h-full rounded-full transition-all', color)} style={{ width: `${score}%` }} />
      </div>
      <span className="text-xs font-mono text-dim">{score}</span>
    </div>
  )
}

// ── Priority pill ─────────────────────────────────────────────────────
export function PriorityDot({ score }: { score: number }) {
  const variant: BadgeVariant = score >= 20 ? 'high' : score >= 10 ? 'medium' : 'low'
  const label = score >= 20 ? 'Critical' : score >= 10 ? 'High' : 'Low'
  return <Badge label={label} variant={variant} />
}
