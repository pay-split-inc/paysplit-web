import { useApiStatus } from '../application/use-api-status'

/** Temporary: proves the web app can talk to the API. */
export function StatusPage() {
  const { isPending, error } = useApiStatus()

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-2xl font-semibold">PaySplit</h1>
      <p role="status" className="mt-2">
        {isPending ? 'Checking the API…' : error ? error.message : 'The API is up.'}
      </p>
    </main>
  )
}
