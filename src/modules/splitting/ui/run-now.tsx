import { useState } from 'react'
import { AppError } from '@/shared/errors/app-error'
import { naira } from '@/shared/money/naira'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Modal } from '@/shared/ui/modal'
import { usePreview, useRunNow } from '../application/splitting'
import { StepsTable } from './steps-table'

/** "Run now": shows what would happen, and only then splits. */
export function RunNowButton() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <div className="w-40">
        <Button onClick={() => setOpen(true)}>Run now</Button>
      </div>
      {open && <RunNow onClose={() => setOpen(false)} />}
    </>
  )
}

function RunNow({ onClose }: { onClose: () => void }) {
  const preview = usePreview(true)
  const run = useRunNow()
  const changed = run.error instanceof AppError && run.error.code === 'balance_changed'
  return (
    <Modal title="Run now" onClose={onClose} wide>
      <div className="flex flex-col gap-4 p-6">
        <h2 className="text-xl font-semibold">Split what's in your salary account now</h2>
        {preview.isPending && <p className="text-muted">Working it out…</p>}
        {preview.error && <Alert>{preview.error.message}</Alert>}
        {run.data ? (
          <>
            <p className="rounded-lg bg-green-50 px-3.5 py-2.5 text-sm text-green-800">
              Done. {naira(run.data.run.remainder_kobo)} stays in your salary account.
            </p>
            <StepsTable steps={run.data.steps} />
            <Button look="secondary" onClick={onClose}>
              Close
            </Button>
          </>
        ) : (
          preview.data && (
            <>
              <p className="text-sm text-muted">
                Your active rules applied to {naira(preview.data.available_kobo)}. Percentages are of that amount.{' '}
                {naira(preview.data.remainder_kobo)} would stay in your salary account.
              </p>
              <StepsTable steps={preview.data.steps} />
              <Alert>{run.error && !changed ? run.error.message : undefined}</Alert>
              {changed && (
                <Alert>Your balance changed since this preview. Close and look again before splitting.</Alert>
              )}
              <Button busy={run.isPending} disabled={changed} onClick={() => run.mutate(preview.data.available_kobo)}>
                Confirm and split {naira(preview.data.available_kobo)}
              </Button>
            </>
          )
        )}
      </div>
    </Modal>
  )
}
