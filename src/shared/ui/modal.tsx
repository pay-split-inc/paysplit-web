import { type ReactNode, useEffect, useRef } from 'react'

/**
 * A dialog over the page behind it. Escape and the close button call `onClose`; focus
 * stays inside while it's open, and goes back where it was afterwards.
 */
export function Modal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: string
  onClose?: () => void
  children: ReactNode
  wide?: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    const before = document.activeElement as HTMLElement | null
    // `showModal` makes the rest of the page inert. jsdom doesn't have it.
    if (element && !element.open) {
      if (typeof element.showModal === 'function') element.showModal()
      else element.setAttribute('open', '')
    }
    // Opening moves focus to the first button, which is the close button. Typing should
    // start in the first field instead.
    element?.querySelector<HTMLElement>('input, select, textarea')?.focus()
    return () => before?.focus()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        onClose?.()
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-hidden rounded-2xl outline-none bg-white p-0 text-ink shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      style={{ maxWidth: wide ? '50rem' : '36rem' }}
    >
      {/* Scrolls inside, so a scrollbar can't square off the rounded corners. */}
      <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto [scrollbar-width:thin]">
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-5 right-5 grid size-9 place-items-center rounded-full text-gray-500 hover:bg-gray-100"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      )}
      {children}
      </div>
    </dialog>
  )
}

/** The logo, a heading and a line under it, as at the top of each sign-in step. */
export function ModalHeading({ title, children, mark }: { title: string; children?: ReactNode; mark: ReactNode }) {
  return (
    <header className="flex flex-col items-center gap-2 px-6 pt-8 pb-6 text-center">
      {mark}
      <h1 className="mt-3 text-[1.75rem] font-semibold tracking-tight">{title}</h1>
      {children && <p className="text-base text-muted">{children}</p>}
    </header>
  )
}
