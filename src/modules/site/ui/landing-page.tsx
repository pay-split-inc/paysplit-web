import { Link, Outlet } from '@tanstack/react-router'
import { Logo } from '@/shared/ui/logo'
import hero from './hero.webp'

const arrow = (
  <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M4 10h12m-5-5 5 5-5 5" />
  </svg>
)

/** The first page anyone sees. The sign-in steps open over it. */
export function LandingPage() {
  return (
    <div className="min-h-dvh bg-night bg-[radial-gradient(ellipse_at_10%_100%,#14364f_0%,transparent_55%),radial-gradient(ellipse_at_60%_45%,#16202a_0%,transparent_60%)] text-white">
      <header className="mx-auto flex max-w-[90rem] items-center justify-between gap-6 px-6 py-6 lg:px-14">
        <Link to="/" className="flex items-center gap-2.5 text-lg font-medium">
          <Logo className="size-8" />
          Paysplit
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <a href="#about" className="text-white/90 hover:text-white">
            About PaySplit
          </a>
        </nav>
        <div className="flex items-center gap-6">
          <Link to="/login" className="flex items-center gap-2 text-white/90 hover:text-white">
            Login {arrow}
          </Link>
          <Link
            to="/register"
            className="flex h-14 items-center gap-2 rounded-xl bg-brand-500 px-5 font-medium hover:bg-brand-600"
          >
            Get Started {arrow}
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-[90rem] items-center gap-10 px-6 pt-10 pb-16 lg:grid-cols-[1fr_1.15fr] lg:px-14 lg:pt-24">
        <div className="flex flex-col gap-8">
          <h1 className="text-5xl leading-[0.95] font-normal tracking-tight sm:text-6xl lg:text-7xl">
            We automate salary partitions that ignite financial clarity.
          </h1>
          <p className="max-w-md text-lg text-white/70">
            Your salary lands in its own account, then goes where you've told it: wallets for your goals,
            and the people you support.
          </p>
        </div>
        <img
          src={hero}
          alt="The PaySplit dashboard on a laptop, showing a salary of ₦850,000 split into wallets"
          className="w-full [mask-image:radial-gradient(ellipse_70%_75%_at_55%_45%,black_55%,transparent_100%)]"
          width={970}
          height={739}
        />
      </main>

      <section id="about" className="mx-auto max-w-3xl px-6 pb-24 text-center text-white/70">
        <h2 className="mb-3 text-2xl font-medium text-white">About PaySplit</h2>
        <p>
          PaySplit gives you a salary account. When your pay arrives, your rules share it out at once, so
          savings, rent and family are sorted before you spend.
        </p>
      </section>

      <Outlet />
    </div>
  )
}
