import { useNavigate } from '@tanstack/react-router'
import { SignedIn, useLogOut } from '@/modules/identity'
import { Logo } from '@/shared/ui/logo'

/** Temporary: proves the session works until the real dashboard is built. */
export function DashboardPage() {
  const logOut = useLogOut()
  const navigate = useNavigate()
  return (
    <SignedIn>
      {(me) => (
        <div className="min-h-dvh bg-gray-50">
          <header className="flex items-center justify-between border-b border-line bg-white px-6 py-4">
            <span className="flex items-center gap-2.5 font-medium">
              <Logo className="size-7" /> Paysplit
            </span>
            <button
              type="button"
              className="text-sm text-muted hover:text-ink"
              onClick={() => logOut.mutate(undefined, { onSettled: () => navigate({ to: '/' }) })}
            >
              Log out
            </button>
          </header>
          <main className="mx-auto max-w-3xl p-8">
            <h1 className="text-2xl font-semibold">Hello, {me.first_name}!</h1>
            <p className="mt-2 text-muted">Your dashboard is on its way.</p>
          </main>
        </div>
      )}
    </SignedIn>
  )
}
