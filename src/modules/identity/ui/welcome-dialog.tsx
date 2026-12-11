import { useNavigate } from '@tanstack/react-router'
import { Button } from '@/shared/ui/button'
import { Modal } from '@/shared/ui/modal'
import { SignedIn } from './signed-in'

const steps = [
  { step: 'Step 1', title: 'Profile & Identity Verification', detail: 'Biometric liveness' },
  { step: 'Step 2', title: 'Setup Checklist', detail: 'Income, vaults & rules' },
]

export function WelcomeDialog() {
  const navigate = useNavigate()
  return (
    <SignedIn>
      {(me) => (
        <Modal title="Welcome to PaySplit" wide>
          <header className="flex flex-col items-center gap-2 px-6 pt-10 pb-6 text-center">
            <div className="relative grid size-36 place-items-center">
              <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#fff_0_6%,#eef1f5_6%_12%)] opacity-80 blur-[2px]" aria-hidden="true" />
              <div className="relative grid size-28 place-items-center rounded-full bg-gradient-to-b from-[#0d1b26] to-brand-500">
                <svg viewBox="0 0 24 24" className="size-14 text-white" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12.5 10 17 19 7.5" />
                </svg>
              </div>
            </div>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight">Welcome to PaySplit, {me.first_name}</h1>
            <p className="max-w-lg text-base text-muted">
              Your account and security credentials are confirmed. Let's personalise your profile and set up
              your salary partitions in under 3 minutes.
            </p>
          </header>
          <ol className="grid gap-4 px-6 pb-6 sm:grid-cols-2">
            {steps.map(({ step, title, detail }) => (
              <li key={step} className="flex flex-col gap-2 rounded-2xl border border-line p-5">
                <span className="w-fit rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-500">★ {step}</span>
                <span className="text-lg font-semibold">{title}</span>
                <span className="text-sm text-muted">{detail}</span>
              </li>
            ))}
          </ol>
          <footer className="grid gap-3 border-t border-line p-6 sm:grid-cols-2">
            <Button look="secondary" onClick={() => navigate({ to: '/dashboard' })}>
              Go to Dashboard
            </Button>
            <Button onClick={() => navigate({ to: '/kyc' })}>Continue to KYC</Button>
          </footer>
        </Modal>
      )}
    </SignedIn>
  )
}
