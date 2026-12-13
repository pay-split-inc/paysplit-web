import { useState } from 'react'
import { fromApi } from '@/shared/errors/form-errors'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Modal } from '@/shared/ui/modal'
import { saveFile } from '@/shared/ui/save-file'
import { TextField } from '@/shared/ui/text-field'
import { useDownloadStatement } from '../application/transactions'

/** Downloads a CSV statement for the days chosen. `light`: for a dark background. */
export function ExportButton({ light = false }: { light?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex h-12 items-center gap-2 rounded-lg border px-4 text-sm font-medium ${light ? 'border-white/30 text-white hover:bg-white/10' : 'border-line bg-white text-ink hover:bg-gray-50'}`}
      >
        Export
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 15V3m0 0-4 4m4-4 4 4M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
        </svg>
      </button>
      {open && <ExportDialog onClose={() => setOpen(false)} />}
    </>
  )
}

function ExportDialog({ onClose }: { onClose: () => void }) {
  const download = useDownloadStatement()
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const problem = download.error ? fromApi(download.error) : undefined
  return (
    <Modal title="Export statement" onClose={onClose}>
      <form
        className="flex flex-col gap-4 p-6"
        onSubmit={(event) => {
          event.preventDefault()
          download.mutate(
            { from: from || undefined, to: to || undefined },
            {
              onSuccess: ({ file, name }) => {
                saveFile(file, name)
                onClose()
              },
            },
          )
        }}
      >
        <h2 className="text-xl font-semibold">Export a statement</h2>
        <p className="text-sm text-muted">
          A CSV file of every movement of your money, to open in a spreadsheet. Leave the days empty for everything.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <TextField label="From" type="date" value={from} onChange={(event) => setFrom(event.target.value)} error={problem?.fields.from} />
          <TextField label="To" type="date" value={to} onChange={(event) => setTo(event.target.value)} error={problem?.fields.to} />
        </div>
        <Alert>{problem?.form}</Alert>
        <Button type="submit" busy={download.isPending}>
          Download CSV
        </Button>
      </form>
    </Modal>
  )
}
