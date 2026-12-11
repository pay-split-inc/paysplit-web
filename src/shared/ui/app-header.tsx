import { Link } from '@tanstack/react-router'
import { Logo } from './logo'

const soon = ['Transactions', 'My Wallet', 'Split Rules']

/** The bar across the top of every page for someone logged in. */
export function AppHeader({ name }: { name: string }) {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-[90rem] items-center justify-between gap-6 px-6">
        <Link to="/dashboard" className="flex items-center gap-2.5 font-medium text-ink">
          <Logo className="size-7" /> Paysplit
        </Link>
        <nav aria-label="Main" className="hidden h-full items-stretch gap-6 text-sm md:flex">
          <Link
            to="/dashboard"
            className="flex items-center border-b-2 border-transparent font-medium text-ink"
            activeProps={{ className: 'border-brand-500!' }}
          >
            Dashboard
          </Link>
          {soon.map((item) => (
            <span key={item} className="flex items-center text-muted" title="Coming soon" aria-disabled="true">
              {item}
            </span>
          ))}
        </nav>
        <span className="flex h-9 items-center gap-2 rounded-lg border border-line px-3 text-sm text-ink">
          <span className="grid size-6 place-items-center rounded-full bg-brand-500 text-xs font-semibold text-white" aria-hidden="true">
            {name.slice(0, 1).toUpperCase()}
          </span>
          {name}
        </span>
      </div>
    </header>
  )
}
