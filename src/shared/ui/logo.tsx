/** The PaySplit mark: a rounded tile cut by a slash. */
export function Logo({ className = 'size-7', tone = 'brand' }: { className?: string; tone?: 'brand' | 'dark' }) {
  const fill = tone === 'brand' ? 'fill-brand-500' : 'fill-ink'
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        className={fill}
        d="M10 3h12l7 7v12l-7 7H10l-7-7V10z"
        transform="rotate(8 16 16)"
      />
      <path d="M26 4 6 28" className="stroke-white" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}
