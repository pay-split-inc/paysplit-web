import { Link } from '@tanstack/react-router'
import { SignedIn } from '@/modules/identity'

/** Temporary: where identity checks will start. */
export function KycPage() {
  return (
    <SignedIn>
      {() => (
        <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 p-8 text-white">
          <h1 className="text-2xl font-semibold">Verify your identity</h1>
          <p className="text-white/70">Identity checks open here soon. You can set things up in the meantime.</p>
          <Link to="/dashboard" className="text-brand-500 underline underline-offset-4">
            Go to your dashboard
          </Link>
        </main>
      )}
    </SignedIn>
  )
}
