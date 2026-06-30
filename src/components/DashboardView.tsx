import { Badge } from './ui'

interface DashboardViewProps {
  dashboard: Record<string, any> | null
  title?: string
  subtitle?: string
}

function getNestedValue(obj: Record<string, any> | null | undefined, path: string[]) {
  let current: any = obj
  for (const key of path) {
    if (!current || typeof current !== 'object') return undefined
    current = current[key]
  }
  return current
}

function toArray(value: unknown): any[] {
  if (Array.isArray(value)) return value
  if (!value) return []
  return [value]
}

export default function DashboardView({ dashboard, title = 'Dashboard', subtitle }: DashboardViewProps) {
  if (!dashboard) {
    return null
  }

  const productName =
    getNestedValue(dashboard, ['product', 'title']) ||
    getNestedValue(dashboard, ['product', 'name']) ||
    getNestedValue(dashboard, ['productName']) ||
    getNestedValue(dashboard, ['entityName']) ||
    getNestedValue(dashboard, ['product', 'asin']) ||
    'Product dashboard'

  const price =
    getNestedValue(dashboard, ['product', 'price']) ||
    getNestedValue(dashboard, ['price']) ||
    'N/A'

  const averageRating =
    getNestedValue(dashboard, ['averageRating']) ||
    getNestedValue(dashboard, ['product', 'averageRating']) ||
    getNestedValue(dashboard, ['rating']) ||
    'N/A'

  const sentiment =
    getNestedValue(dashboard, ['overallSentiment']) ||
    getNestedValue(dashboard, ['sentiment']) ||
    'Neutral'

  const complaints = toArray(getNestedValue(dashboard, ['topComplaints']) || getNestedValue(dashboard, ['complaints']))
  const praises = toArray(getNestedValue(dashboard, ['topPraises']) || getNestedValue(dashboard, ['praises']))
  const featureMentions = toArray(getNestedValue(dashboard, ['featureMentions']) || getNestedValue(dashboard, ['features']))

  return (
    <div className="space-y-5">
      <div className="bg-steel border border-frost rounded-xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-mono text-glow uppercase tracking-widest">{title}</p>
            <h3 className="font-display font-semibold text-xl text-white mt-1">{productName}</h3>
            {subtitle && <p className="text-sm text-dim mt-1">{subtitle}</p>}
          </div>
          <Badge label={String(sentiment)} variant={String(sentiment).toLowerCase().includes('neg') ? 'negative' : String(sentiment).toLowerCase().includes('pos') ? 'positive' : 'neutral'} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-steel border border-frost rounded-xl p-5">
          <p className="text-[10px] font-mono text-dim uppercase tracking-widest">Product</p>
          <p className="text-sm text-light mt-2">{productName}</p>
        </div>
        <div className="bg-steel border border-frost rounded-xl p-5">
          <p className="text-[10px] font-mono text-dim uppercase tracking-widest">Price</p>
          <p className="text-sm text-light mt-2">{price}</p>
        </div>
        <div className="bg-steel border border-frost rounded-xl p-5">
          <p className="text-[10px] font-mono text-dim uppercase tracking-widest">Average Rating</p>
          <p className="text-sm text-light mt-2">{averageRating}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-steel border border-frost rounded-xl p-6">
          <h4 className="text-[11px] font-mono text-danger uppercase tracking-widest mb-3">Top Complaints</h4>
          {complaints.length ? (
            <ul className="space-y-2">
              {complaints.map((item, i) => (
                <li key={i} className="text-sm text-light">• {typeof item === 'string' ? item : item?.label || item?.name || JSON.stringify(item)}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-dim">No complaints reported.</p>
          )}
        </div>

        <div className="bg-steel border border-frost rounded-xl p-6">
          <h4 className="text-[11px] font-mono text-acid uppercase tracking-widest mb-3">Top Praises</h4>
          {praises.length ? (
            <ul className="space-y-2">
              {praises.map((item, i) => (
                <li key={i} className="text-sm text-light">• {typeof item === 'string' ? item : item?.label || item?.name || JSON.stringify(item)}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-dim">No praise data available.</p>
          )}
        </div>
      </div>

      <div className="bg-steel border border-frost rounded-xl p-6">
        <h4 className="text-[11px] font-mono text-glow uppercase tracking-widest mb-4">Feature Mentions</h4>
        {featureMentions.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-frost text-dim">
                  <th className="py-2 pr-4">Feature</th>
                  <th className="py-2 pr-4">Mentions</th>
                  <th className="py-2">Signal</th>
                </tr>
              </thead>
              <tbody>
                {featureMentions.map((item, i) => {
                  const name = typeof item === 'string' ? item : item?.feature || item?.name || item?.label || `Feature ${i + 1}`
                  const count = typeof item === 'string' ? 1 : item?.mentions || item?.count || item?.frequency || 1
                  const signal = typeof item === 'string' ? 'Mentioned' : item?.signal || item?.sentiment || 'Mentioned'
                  return (
                    <tr key={i} className="border-b border-frost/40">
                      <td className="py-2 pr-4 text-light">{name}</td>
                      <td className="py-2 pr-4 text-light">{count}</td>
                      <td className="py-2 text-dim">{signal}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-dim">No feature mention data available.</p>
        )}
      </div>
    </div>
  )
}
