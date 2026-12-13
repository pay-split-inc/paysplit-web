import { monthlyFlows, useTransactions } from '@/modules/ledger'
import { naira } from '@/shared/money/naira'
import { Card } from '@/shared/ui/card'

const MONTHS = 6
const monthName = new Intl.DateTimeFormat('en-NG', { month: 'short', year: '2-digit' })

/** Money sent to wallets (up) and beneficiaries (down), month by month. */
export function CashFlow() {
  const transactions = useTransactions()
  const months = monthlyFlows(transactions.data ?? [], MONTHS)
  const received = months.reduce((sum, month) => sum + month.received, 0)
  const largest = Math.max(1, ...months.flatMap((month) => [month.wallets, month.beneficiaries]))
  const [width, height, middle, reach] = [600, 240, 120, 100]
  const step = width / MONTHS

  return (
    <Card title="Salary Allocation & Split Cash Flow" className="bg-gray-50">
      <div className="rounded-xl bg-white p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <p>
            <span className="text-2xl font-semibold">{naira(received)}</span>
            <span className="ml-2 text-xs text-muted">received in the last {MONTHS} months</span>
          </p>
          <p className="flex gap-4 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-brand-500" /> Wallets
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-ink" /> Beneficiaries
            </span>
          </p>
        </div>
        <svg viewBox={`0 0 ${width} ${height + 24}`} className="mt-4 w-full" role="img" aria-label="Money to wallets and beneficiaries by month">
          <line x1="0" x2={width} y1={middle} y2={middle} stroke="#98a2b3" strokeDasharray="4 4" />
          {months.map((month, index) => {
            const x = index * step + step / 2
            const up = (month.wallets / largest) * reach
            const down = (month.beneficiaries / largest) * reach
            return (
              <g key={month.month.toISOString()}>
                <title>
                  {`${monthName.format(month.month)}: ${naira(month.wallets)} to wallets, ${naira(month.beneficiaries)} to beneficiaries`}
                </title>
                <line x1={x} x2={x} y1="0" y2={height} stroke="#eef0f3" strokeDasharray="4 4" />
                {up > 0 && <rect x={x - 18} y={middle - up} width="36" height={up} rx="6" fill="#36a6f5" />}
                {down > 0 && <rect x={x - 18} y={middle} width="36" height={down} rx="6" fill="#101828" />}
                <text x={x} y={height + 18} textAnchor="middle" className="fill-gray-500 text-[11px]">
                  {monthName.format(month.month)}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </Card>
  )
}
