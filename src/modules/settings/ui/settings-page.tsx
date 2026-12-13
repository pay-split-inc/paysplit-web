import { Link } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'
import { AppPage, type Me, useSetContact } from '@/modules/identity'
import { useSalaryAccount } from '@/modules/salary'
import { useVerification } from '@/modules/verification'
import { fromApi } from '@/shared/errors/form-errors'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Badge, Card, type Tone } from '@/shared/ui/card'
import { TextField } from '@/shared/ui/text-field'

export function SettingsPage() {
  return (
    <AppPage title="Profile & Settings">
      {(me) => (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card title="Your details">
            <Details
              rows={[
                ['Name', `${me.first_name} ${me.last_name}`],
                ['Email', me.email],
                ['Country', me.country ?? 'Not set'],
              ]}
            />
            <p className="mt-3 text-xs text-muted">
              Your name and email are the ones you signed up with, and match your identity check.
            </p>
          </Card>
          <Card title="Phone number">
            <Contact me={me} />
          </Card>
          <Card title="Identity verification">
            <Verification />
          </Card>
          <Card title="Salary account">
            <SalaryAccount holder={`${me.first_name} ${me.last_name}`} />
          </Card>
        </div>
      )}
    </AppPage>
  )
}

function Details({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
      {rows.map(([name, value]) => (
        <div key={name} className="contents">
          <dt className="text-muted">{name}</dt>
          <dd className="font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Contact({ me }: { me: Me }) {
  const setContact = useSetContact()
  const [phone, setPhone] = useState(me.phone ?? '')
  const [saved, setSaved] = useState(false)
  const problem = setContact.error ? fromApi(setContact.error) : undefined

  function submit(event: FormEvent) {
    event.preventDefault()
    setSaved(false)
    const typed = phone.trim()
    setContact.mutate(
      { country: me.country ?? 'NG', phone: typed.startsWith('+') ? typed : `+234 ${typed}` },
      { onSuccess: () => setSaved(true) },
    )
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={submit}>
      <TextField
        label="Mobile number"
        inputMode="tel"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        error={problem?.fields.phone}
      />
      <Alert>{problem?.form}</Alert>
      {saved && (
        <p role="status" className="text-sm text-green-700">
          Saved.
        </p>
      )}
      <div className="w-40">
        <Button type="submit" busy={setContact.isPending}>
          Save
        </Button>
      </div>
    </form>
  )
}

const kycWords: Record<string, [string, Tone]> = {
  not_started: ['Not started', 'gray'],
  in_progress: ['In progress', 'amber'],
  action_required: ['Action required', 'amber'],
  approved: ['Approved', 'green'],
  rejected: ['Rejected', 'red'],
}

function Verification() {
  const kyc = useVerification()
  if (kyc.isPending) return <p className="text-muted">Loading…</p>
  if (kyc.error) return <Alert>{kyc.error.message}</Alert>
  const [words, tone] = kycWords[kyc.data.status] ?? ['Unknown', 'gray']
  return (
    <div className="flex flex-col gap-4">
      <Details
        rows={[
          ['Status', <Badge key="status" tone={tone}>{words}</Badge>],
          ['Checked with', kyc.data.id_type ? kyc.data.id_type.toUpperCase() : '—'],
          ['Number', kyc.data.masked_id ?? '—'],
        ]}
      />
      {kyc.data.status !== 'approved' && (
        <Link to="/kyc" className="w-fit rounded-lg bg-brand-500 px-4 py-2 text-sm text-white">
          Continue verification
        </Link>
      )}
    </div>
  )
}

function SalaryAccount({ holder }: { holder: string }) {
  const account = useSalaryAccount()
  const [copied, setCopied] = useState(false)
  if (account.isPending) return <p className="text-muted">Loading…</p>
  if (account.error) return <Alert>{account.error.message}</Alert>
  if (!account.data) {
    return (
      <p className="text-sm text-muted">
        Not opened yet. Open it from the{' '}
        <Link to="/dashboard" className="text-brand-500">
          dashboard
        </Link>
        .
      </p>
    )
  }
  return (
    <Details
      rows={[
        [
          'Account number',
          <span key="number" className="flex items-center gap-3">
            {account.data.account_number}
            <button
              type="button"
              className="text-sm font-normal text-brand-500"
              onClick={() => {
                void navigator.clipboard?.writeText(account.data?.account_number ?? '')
                setCopied(true)
              }}
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
          </span>,
        ],
        ['Bank', account.data.bank_name],
        ['Name', holder],
        ['Opened', new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium' }).format(new Date(account.data.created_at))],
      ]}
    />
  )
}
