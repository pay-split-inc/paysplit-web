import { useState } from 'react'
import { type Range, ranges, useCashFlow } from '@/modules/ledger'
import { naira } from '@/shared/money/naira'
import { Alert } from '@/shared/ui/alert'
import { Card } from '@/shared/ui/card'

/** Money sent to wallets (up) and beneficiaries (down), by day or month. */
export function CashFlow() {
  const [range, setRange] = useState<Range>('6m')
  const flow = useCashFlow(range)
  const received = flow.buckets.reduce((sum, bucket) => sum + bucket.received, 0)
  const largest = Math.max(1, ...flow.buckets.flatMap((bucket) => [bucket.wallets, bucket.beneficiaries]))
  const [width, height, middle, reach] = [600, 240, 120, 100]
  const step = width / flow.buckets.length
  const bar = Math.min(36, step * 0.6)
  const everyLabel = Math.ceil(flow.buckets.length / 8)
  const chosen = ranges.find(([value]) => value === range)?.[1].toLowerCase()

  return (
    <Card title="Salary Allocation & Split Cash Flow" className="bg-gray-50">
      <div className="rounded-xl bg-white p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <p>
            <span className="text-2xl font-semibold">{naira(received)}</span>
            <span className="ml-2 text-xs text-muted">received in the {chosen}</span>
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-brand-500" /> Wallets
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-ink" /> Beneficiaries
            </span>
            <select
              aria-label="Date range"
              value={range}
              onChange={(event) => setRange(event.target.value as Range)}
              className="h-8 rounded-lg border border-line bg-white px-2 text-xs"
            >
              {ranges.map(([value, words]) => (
                <option key={value} value={value}>
                  {words}
                </option>
              ))}
            </select>
          </div>
        </div>
        {flow.error && <Alert>{flow.error.message}</Alert>}
        <svg viewBox={`0 0 ${width} ${height + 24}`} className="mt-4 w-full" role="img" aria-label="Money to wallets and beneficiaries over time">
          <line x1="0" x2={width} y1={middle} y2={middle} stroke="#98a2b3" strokeDasharray="4 4" />
          {flow.buckets.map((bucket, index) => {
            const x = index * step + step / 2
            const up = (bucket.wallets / largest) * reach
            const down = (bucket.beneficiaries / largest) * reach
            return (
              <g key={bucket.label}>
                <title>{`${bucket.label}: ${naira(bucket.wallets)} to wallets, ${naira(bucket.beneficiaries)} to beneficiaries`}</title>
                {up > 0 && <rect x={x - bar / 2} y={middle - up} width={bar} height={up} rx={Math.min(6, bar / 3)} fill="#36a6f5" />}
                {down > 0 && <rect x={x - bar / 2} y={middle} width={bar} height={down} rx={Math.min(6, bar / 3)} fill="#101828" />}
                {index % everyLabel === 0 && (
                  <text x={x} y={height + 18} textAnchor="middle" className="fill-gray-500 text-[11px]">
                    {bucket.label}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      </div>
    </Card>
  )
}
