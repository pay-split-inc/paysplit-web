import { Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { type Me, SignedIn } from '@/modules/identity'
import { AppHeader } from '@/shared/ui/app-header'
import { Button } from '@/shared/ui/button'
import { Modal } from '@/shared/ui/modal'
import { type Step, stepFor, useVerification } from '../application/kyc'
import { IdentityStep } from './identity-step'
import { LivenessStep } from './liveness-step'
import { ProfileStep } from './profile-step'

const steps = [
  { key: 'profile', label: 'Profile Basics' },
  { key: 'identity', label: 'Identity Verification' },
  { key: 'liveness', label: 'Biometrics Liveness' },
] as const

export function KycPage() {
  return <SignedIn>{(me) => <Kyc me={me} />}</SignedIn>
}

function Kyc({ me }: { me: Me }) {
  const kyc = useVerification()
  const navigate = useNavigate()
  // Set by "Previous", to change an earlier answer.
  const [goneBack, setGoneBack] = useState<Step>()

  const profileDone = me.country === 'NG' && Boolean(me.phone)
  const current = kyc.data ? stepFor(profileDone, kyc.data) : undefined
  const shown = goneBack ?? current
  const index = steps.findIndex((step) => step.key === shown)
  const previous = index > 0 ? steps[index - 1].key : undefined

  return (
    <div className="min-h-dvh bg-gray-50 text-ink">
      <AppHeader name={me.first_name} />
      <main className="mx-auto max-w-[90rem] px-6 py-6">
        <h1 className="text-2xl">Complete KYC</h1>
        <nav aria-label="Breadcrumb" className="mt-1 text-sm">
          <Link to="/dashboard" className="text-brand-500">
            Dashboard
          </Link>
          <span className="text-muted"> / Onboarding</span>
        </nav>

        <div className="mt-5 grid gap-4 rounded-3xl border border-line bg-white p-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <aside className="flex flex-col items-center gap-6 rounded-2xl bg-gradient-to-b from-sky-50 to-white px-6 py-10">
            <svg viewBox="0 0 64 64" className="size-20 text-gray-400" aria-hidden="true">
              <rect x="12" y="6" width="40" height="52" rx="5" className="fill-gray-100 stroke-gray-300" />
              <circle cx="32" cy="24" r="7" className="fill-gray-400" />
              <path d="M20 44c2-7 7-10 12-10s10 3 12 10" className="fill-gray-400" />
            </svg>
            <ol className="flex flex-col items-center gap-5">
              {steps.map((step, position) => {
                const done = current === 'approved' || position < steps.findIndex((s) => s.key === current)
                const here = step.key === shown
                return (
                  <li key={step.key} aria-current={here ? 'step' : undefined} className="flex flex-col items-center gap-1.5">
                    <span
                      className={`grid size-5 place-items-center rounded-full text-[0.7rem] text-white ${here ? 'bg-brand-500' : done ? 'bg-ink' : 'border border-gray-400 bg-white text-gray-400'}`}
                      aria-hidden="true"
                    >
                      ✓
                    </span>
                    <span className={here ? 'text-lg text-brand-500' : 'text-lg text-gray-500'}>
                      {step.label}
                      {done && !here && <span className="sr-only"> (done)</span>}
                    </span>
                  </li>
                )
              })}
            </ol>
            <p className="max-w-64 text-center text-sm">We'll use these details for verification and messages about your account.</p>
          </aside>

          <section className="flex flex-col rounded-2xl bg-gray-50 p-2">
            <div className="flex items-center justify-between px-3 py-2 text-sm">
              <button
                type="button"
                disabled={!previous}
                onClick={() => setGoneBack(previous)}
                className="text-muted enabled:hover:text-ink disabled:invisible"
              >
                ‹ Previous
              </button>
              <Link to="/dashboard" className="text-brand-500">
                Skip for now ›
              </Link>
            </div>
            <div className="flex min-h-[28rem] flex-1 flex-col rounded-xl border border-line bg-white p-6 sm:p-10">
              {kyc.isPending && <p role="status">Loading…</p>}
              {kyc.error && <p role="alert">{kyc.error.message}</p>}
              {kyc.data && shown === 'profile' && <ProfileStep me={me} onDone={() => setGoneBack(undefined)} />}
              {kyc.data && shown === 'identity' && <IdentityStep onDone={() => setGoneBack(undefined)} />}
              {kyc.data && (shown === 'liveness' || shown === 'approved') && <LivenessStep kyc={kyc.data} />}
              {shown === 'rejected' && (
                <div role="alert" className="flex flex-col gap-3">
                  <h2 className="text-2xl font-medium">We couldn't verify your identity</h2>
                  <p className="text-muted">
                    Your selfies didn't pass enough times. Contact support, and we'll help you finish.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      {shown === 'approved' && (
        <Modal title="Identity approved">
          <div className="flex flex-col items-center gap-2 px-6 pt-10 pb-6 text-center">
            <div className="grid size-24 place-items-center rounded-full bg-gradient-to-b from-[#0d1b26] to-brand-500">
              <svg viewBox="0 0 24 24" className="size-12 text-white" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12.5 10 17 19 7.5" />
              </svg>
            </div>
            <h2 className="mt-4 text-xl">Identity Approved</h2>
            <p className="max-w-sm text-muted">
              Your {kyc.data?.id_type === 'nin' ? 'NIN' : 'BVN'} and liveness check have been confirmed by the provider.
            </p>
          </div>
          <footer className="border-t border-line p-6">
            <Button onClick={() => navigate({ to: '/dashboard' })}>Continue to Setup Checklist</Button>
          </footer>
        </Modal>
      )}
    </div>
  )
}
