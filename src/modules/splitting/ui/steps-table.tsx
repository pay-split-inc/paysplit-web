import { naira } from '@/shared/money/naira'
import { Badge } from '@/shared/ui/card'
import { type SplitStep, stepStatus } from '../application/splitting'

/** Each rule's part in a split, in the order they ran. */
export function StepsTable({ steps }: { steps: SplitStep[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-muted">
          <tr className="border-b border-line">
            <th className="py-2 font-normal">Rule</th>
            <th className="py-2 font-normal">Destination</th>
            <th className="py-2 font-normal">Priority</th>
            <th className="py-2 text-right font-normal">Requested</th>
            <th className="py-2 text-right font-normal">Amount</th>
            <th className="py-2 pl-4 font-normal">Status</th>
          </tr>
        </thead>
        <tbody>
          {steps.map((step) => {
            const status = stepStatus(step.status)
            return (
              <tr key={step.rule_id} className="border-b border-line last:border-0">
                <td className="py-2.5">{step.rule_name}</td>
                <td className="py-2.5">
                  {step.destination.name}
                  <span className="text-muted"> · {step.destination.type}</span>
                </td>
                <td className="py-2.5">{step.priority}</td>
                <td className="py-2.5 text-right">{naira(step.requested_kobo)}</td>
                <td className="py-2.5 text-right font-medium">{naira(step.amount_kobo)}</td>
                <td className="py-2.5 pl-4">
                  <Badge tone={status.tone}>{status.words}</Badge>
                  {step.available_kobo !== null && (
                    <span className="block text-xs text-muted">{naira(step.available_kobo)} was left</span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
