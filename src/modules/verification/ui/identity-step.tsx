import { type FormEvent, useState } from 'react'
import { fromApi } from '@/shared/errors/form-errors'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { type IdType, useSubmitIdentity } from '../application/kyc'

const kinds: Record<IdType, { tab: string; button: string; help: string }> = {
  bvn: {
    tab: 'Bank Verification Number (BVN)',
    button: 'Verify BVN',
    help: 'Dial *565*0# on your registered mobile number to check your BVN.',
  },
  nin: {
    tab: 'National ID (NIN)',
    button: 'Verify NIN',
    help: 'Your NIN is on your NIN slip or ID card, or dial *346# on your registered number.',
  },
}

export function IdentityStep({ onDone }: { onDone: () => void }) {
  const submit = useSubmitIdentity()
  const [idType, setIdType] = useState<IdType>('bvn')
  const [number, setNumber] = useState('')
  const [error, setError] = useState<string>()
  const [formError, setFormError] = useState<string>()

  async function verify(event: FormEvent) {
    event.preventDefault()
    setFormError(undefined)
    const digits = number.replace(/\s/g, '')
    if (!/^[0-9]{11}$/.test(digits)) return setError('Enter the 11 digits of the number.')
    setError(undefined)
    try {
      await submit.mutateAsync({ idType, number: digits })
      onDone()
    } catch (failure) {
      const found = fromApi(failure)
      setError(found.fields.number)
      setFormError(found.form)
    }
  }

  return (
    <form noValidate onSubmit={verify} className="flex h-full flex-col gap-6">
      <div>
        <h2 className="text-2xl font-medium">Select Verification Region</h2>
        <p className="mt-1 text-muted">Provide government identification credentials corresponding to your country.</p>
      </div>
      <Alert>{formError}</Alert>
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="sr-only">Region</legend>
        <label className="flex cursor-pointer items-start justify-between rounded-xl border border-ink p-3">
          <span>
            <span className="block text-sm font-medium">Nigeria Identity</span>
            <span className="text-xs text-muted">BVN + NIN</span>
          </span>
          <input type="radio" name="region" value="ng" defaultChecked className="size-5 accent-ink" />
        </label>
        <label className="flex items-start justify-between rounded-xl border border-line p-3 text-muted">
          <span>
            <span className="block text-sm font-medium">International ID</span>
            <span className="text-xs">Coming soon</span>
          </span>
          <input type="radio" name="region" value="international" disabled className="size-5" />
        </label>
      </fieldset>
      <div className="flex flex-col gap-2">
        <span id="method" className="text-sm font-medium text-gray-700">
          Select Identity Verification Method *
        </span>
        <div role="radiogroup" aria-labelledby="method" className="flex w-fit gap-1 rounded-lg bg-gray-100 p-1 text-sm">
          {(Object.keys(kinds) as IdType[]).map((kind) => (
            <button
              key={kind}
              type="button"
              role="radio"
              aria-checked={idType === kind}
              onClick={() => setIdType(kind)}
              className={`rounded-md px-3 py-1.5 ${idType === kind ? 'bg-white font-medium text-ink shadow-sm' : 'text-muted'}`}
            >
              {kinds[kind].tab}
            </button>
          ))}
        </div>
        <label htmlFor="number" className="sr-only">
          {kinds[idType].tab}
        </label>
        <input
          id="number"
          value={number}
          onChange={(event) => setNumber(event.target.value)}
          inputMode="numeric"
          autoComplete="off"
          placeholder="e.g. 22234918239"
          aria-invalid={error ? true : undefined}
          aria-describedby="number-help"
          className={`h-12 rounded-lg border bg-white px-3.5 text-ink placeholder:text-muted focus:outline-2 focus:outline-brand-500 ${error ? 'border-red-500' : 'border-line'}`}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <p id="number-help" className="text-xs text-muted">
          {kinds[idType].help} Your number is encrypted, sent over a secure connection to the verification
          provider, and never logged.
        </p>
      </div>
      <Button type="submit" busy={submit.isPending} className="mt-auto">
        {kinds[idType].button}
      </Button>
    </form>
  )
}
