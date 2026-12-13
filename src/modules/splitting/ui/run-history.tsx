import { useState } from 'react'
import { naira } from '@/shared/money/naira'
import { Alert } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/card'
import { runStatus, useRun, useRuns } from '../application/splitting'
import { StepsTable } from './steps-table'

const when = new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short' })

/** Every split, newest first. Each opens to show its steps. */
export function RunHistory({ limit }: { limit?: number }) {
  const runs = useRuns()
  const [open, setOpen] = useState<string>()
  if (runs.isPending) return <p className="text-muted">Loading…</p>
  if (runs.error) return <Alert>{runs.error.message}</Alert>
  if (runs.data.length === 0) return <p className="text-muted">No splits yet. One runs when a salary arrives.</p>
  return (
    <ul className="flex flex-col divide-y divide-line">
      {runs.data.slice(0, limit).map((run) => {
        const status = runStatus(run.status)
        return (
          <li key={run.id} className="py-3">
            <button
              type="button"
              className="flex w-full flex-wrap items-center justify-between gap-3 text-left"
              aria-expanded={open === run.id}
              onClick={() => setOpen(open === run.id ? undefined : run.id)}
            >
              <span>
                <span className="font-medium">{run.trigger === 'salary' ? 'Salary split' : 'Run now'}</span>
                <span className="block text-sm text-muted">{when.format(new Date(run.created_at))}</span>
              </span>
              <span className="flex flex-wrap items-center gap-4 text-sm">
                <span>Used {naira(run.available_kobo)}</span>
                <span className="text-muted">Wallets {naira(run.to_wallets_kobo)}</span>
                <span className="text-muted">
                  Sent {naira(run.to_beneficiaries_kobo)}
                  {run.on_the_way_kobo > 0 && ` (+${naira(run.on_the_way_kobo)} on the way)`}
                </span>
                <span className="text-muted">Left {naira(run.remainder_kobo)}</span>
                <Badge tone={status.tone}>{status.words}</Badge>
              </span>
            </button>
            {open === run.id && <RunSteps id={run.id} />}
          </li>
        )
      })}
    </ul>
  )
}

function RunSteps({ id }: { id: string }) {
  const run = useRun(id)
  if (run.isPending) return <p className="mt-2 text-sm text-muted">Loading…</p>
  if (run.error) return <Alert>{run.error.message}</Alert>
  return (
    <div className="mt-3 rounded-xl bg-gray-50 p-3">
      <StepsTable steps={run.data.steps} />
    </div>
  )
}
