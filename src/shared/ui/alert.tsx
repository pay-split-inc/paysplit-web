/** A message about the whole form, such as a wrong password. Read out as soon as it appears. */
export function Alert({ children }: { children?: string }) {
  if (!children) return null
  return (
    <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
      {children}
    </p>
  )
}
