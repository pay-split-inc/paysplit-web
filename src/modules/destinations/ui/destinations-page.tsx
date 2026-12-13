import { useState } from 'react'
import { AppPage } from '@/modules/identity'
import { fromApi } from '@/shared/errors/form-errors'
import { naira, toKobo } from '@/shared/money/naira'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Card, SelectField } from '@/shared/ui/card'
import { Modal } from '@/shared/ui/modal'
import { TextField } from '@/shared/ui/text-field'
import {
  type BeneficiaryCategory,
  type WalletCategory,
  beneficiaryCategories,
  label,
  useBanks,
  useBeneficiaries,
  useCreateBeneficiary,
  useCreateWallet,
  useLookUpAccount,
  useRemoveBeneficiary,
  useRemoveWallet,
  useWallets,
  walletCategories,
} from '../application/destinations'

export function DestinationsPage() {
  return <AppPage title="Destinations">{() => <Destinations />}</AppPage>
}

function Destinations() {
  const [adding, setAdding] = useState<'wallet' | 'beneficiary'>()
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card
        title="Wallets"
        action={
          <button type="button" className="text-sm font-medium text-brand-500" onClick={() => setAdding('wallet')}>
            + New wallet
          </button>
        }
      >
        <WalletList />
      </Card>
      <Card
        title="Beneficiaries"
        action={
          <button type="button" className="text-sm font-medium text-brand-500" onClick={() => setAdding('beneficiary')}>
            + Add beneficiary
          </button>
        }
      >
        <BeneficiaryList />
      </Card>
      {adding === 'wallet' && <NewWallet onClose={() => setAdding(undefined)} />}
      {adding === 'beneficiary' && <NewBeneficiary onClose={() => setAdding(undefined)} />}
    </div>
  )
}

function WalletList() {
  const wallets = useWallets()
  const remove = useRemoveWallet()
  if (wallets.isPending) return <p className="text-muted">Loading…</p>
  if (wallets.error) return <Alert>{wallets.error.message}</Alert>
  if (wallets.data.length === 0) return <p className="text-muted">No wallets yet. Create one to save into.</p>
  return (
    <ul className="flex flex-col divide-y divide-line">
      {remove.error && <Alert>{remove.error.message}</Alert>}
      {wallets.data.map((wallet) => {
        const progress = wallet.target_kobo ? Math.min(100, (wallet.balance_kobo / wallet.target_kobo) * 100) : undefined
        return (
          <li key={wallet.id} className="flex items-center justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="font-medium">{wallet.name}</p>
              <p className="text-sm text-muted">{label(wallet.category)}</p>
              {progress !== undefined && wallet.target_kobo && (
                <div className="mt-1.5 flex items-center gap-2 text-xs text-muted">
                  <span className="h-1.5 w-32 overflow-hidden rounded-full bg-gray-100">
                    <span className="block h-full bg-brand-500" style={{ width: `${progress}%` }} />
                  </span>
                  {Math.floor(progress)}% of {naira(wallet.target_kobo)}
                </div>
              )}
            </div>
            <div className="flex items-center gap-4">
              <span className="font-medium">{naira(wallet.balance_kobo)}</span>
              <button
                type="button"
                className="text-sm text-muted hover:text-red-600"
                onClick={() => {
                  if (window.confirm(`Remove the wallet "${wallet.name}"?`)) remove.mutate(wallet.id)
                }}
              >
                Remove
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function BeneficiaryList() {
  const beneficiaries = useBeneficiaries()
  const remove = useRemoveBeneficiary()
  if (beneficiaries.isPending) return <p className="text-muted">Loading…</p>
  if (beneficiaries.error) return <Alert>{beneficiaries.error.message}</Alert>
  if (beneficiaries.data.length === 0) return <p className="text-muted">No beneficiaries yet. Add a bank account to send to.</p>
  return (
    <ul className="flex flex-col divide-y divide-line">
      {remove.error && <Alert>{remove.error.message}</Alert>}
      {beneficiaries.data.map((beneficiary) => (
        <li key={beneficiary.id} className="flex items-center justify-between gap-4 py-3">
          <div className="min-w-0">
            <p className="font-medium">{beneficiary.name}</p>
            <p className="text-sm text-muted">
              {beneficiary.account_name} · {beneficiary.bank_name} {beneficiary.masked_account_number}
            </p>
          </div>
          <button
            type="button"
            className="text-sm text-muted hover:text-red-600"
            onClick={() => {
              if (window.confirm(`Remove "${beneficiary.name}"?`)) remove.mutate(beneficiary.id)
            }}
          >
            Remove
          </button>
        </li>
      ))}
    </ul>
  )
}

function NewWallet({ onClose }: { onClose: () => void }) {
  const create = useCreateWallet()
  const [name, setName] = useState('')
  const [category, setCategory] = useState<WalletCategory>('savings')
  const [target, setTarget] = useState('')
  const [targetError, setTargetError] = useState<string>()
  const problem = create.error ? fromApi(create.error) : undefined
  return (
    <Modal title="New wallet" onClose={onClose}>
      <form
        className="flex flex-col gap-4 p-6"
        onSubmit={(event) => {
          event.preventDefault()
          const target_kobo = target.trim() ? toKobo(target) : null
          if (target_kobo === undefined) return setTargetError('Enter an amount in naira, or leave it empty.')
          setTargetError(undefined)
          create.mutate({ name: name.trim(), category, target_kobo }, { onSuccess: onClose })
        }}
      >
        <h2 className="text-xl font-semibold">New wallet</h2>
        <TextField label="Name" value={name} onChange={(event) => setName(event.target.value)} error={problem?.fields.name} />
        <SelectField label="Category" value={category} onChange={(value) => setCategory(value as WalletCategory)}>
          {walletCategories.map((option) => (
            <option key={option} value={option}>
              {label(option)}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Target (₦, optional)"
          inputMode="decimal"
          value={target}
          onChange={(event) => setTarget(event.target.value)}
          error={targetError ?? problem?.fields.target_kobo}
        />
        <Alert>{problem?.form}</Alert>
        <Button type="submit" busy={create.isPending}>
          Create wallet
        </Button>
      </form>
    </Modal>
  )
}

function NewBeneficiary({ onClose }: { onClose: () => void }) {
  const banks = useBanks()
  const lookUp = useLookUpAccount()
  const create = useCreateBeneficiary()
  const [bankCode, setBankCode] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [name, setName] = useState('')
  const [category, setCategory] = useState<BeneficiaryCategory>('family')
  const [narration, setNarration] = useState('')
  const looked = lookUp.data
  const lookupProblem = lookUp.error ? fromApi(lookUp.error) : undefined
  const problem = create.error ? fromApi(create.error) : undefined
  const account = { bank_code: bankCode, account_number: accountNumber }
  const ready = bankCode !== '' && /^\d{10}$/.test(accountNumber)

  return (
    <Modal title="Add beneficiary" onClose={onClose}>
      <form
        className="flex flex-col gap-4 p-6"
        onSubmit={(event) => {
          event.preventDefault()
          if (!looked) return lookUp.mutate(account)
          create.mutate(
            { name: name.trim() || looked.account_name, category, narration: narration.trim() || null, account },
            { onSuccess: onClose },
          )
        }}
      >
        <h2 className="text-xl font-semibold">Add a beneficiary</h2>
        <SelectField
          label="Bank"
          value={bankCode}
          onChange={(value) => {
            setBankCode(value)
            lookUp.reset()
          }}
          error={lookupProblem?.fields.bank_code}
        >
          <option value="">{banks.isPending ? 'Loading banks…' : 'Choose a bank'}</option>
          {/* Flutterwave lists some codes twice, under different names. */}
          {banks.data?.map((bank) => (
            <option key={`${bank.code} ${bank.name}`} value={bank.code}>
              {bank.name}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Account number"
          inputMode="numeric"
          maxLength={10}
          value={accountNumber}
          onChange={(event) => {
            setAccountNumber(event.target.value.replace(/\D/g, ''))
            lookUp.reset()
          }}
          error={lookupProblem?.fields.account_number}
        />
        <Alert>{lookupProblem?.form ?? (banks.error ? banks.error.message : undefined)}</Alert>
        {looked && (
          <>
            <p className="rounded-lg bg-green-50 px-3.5 py-2.5 text-sm text-green-800">
              {looked.account_name} · {looked.bank_name}
            </p>
            <TextField
              label="Name to show"
              placeholder={looked.account_name}
              value={name}
              onChange={(event) => setName(event.target.value)}
              error={problem?.fields.name}
            />
            <SelectField label="Category" value={category} onChange={(value) => setCategory(value as BeneficiaryCategory)}>
              {beneficiaryCategories.map((option) => (
                <option key={option} value={option}>
                  {label(option)}
                </option>
              ))}
            </SelectField>
            <TextField
              label="Narration (optional)"
              maxLength={50}
              value={narration}
              onChange={(event) => setNarration(event.target.value)}
              error={problem?.fields.narration}
            />
          </>
        )}
        <Alert>{problem?.form}</Alert>
        <Button type="submit" disabled={!ready} busy={lookUp.isPending || create.isPending}>
          {looked ? 'Save beneficiary' : 'Check account'}
        </Button>
      </form>
    </Modal>
  )
}
