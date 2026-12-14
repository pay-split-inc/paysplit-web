import { Link } from '@tanstack/react-router'
import { naira } from '@/shared/money/naira'
import { Alert } from '@/shared/ui/alert'
import { Card } from '@/shared/ui/card'
import { useOverview } from '../application/admin'
import { AdminPage } from './admin-page'

export function OverviewPage() {
  return <AdminPage title="Overview">{() => <Overview />}</AdminPage>
}

function Overview() {
  const overview = useOverview()
  const figures = overview.data
    ? [
        ['Registered users', String(overview.data.users)],
        ['Verified (KYC approved)', String(overview.data.verified)],
        ['Not verified', String(overview.data.unverified)],
        ['Salary received through PaySplit', naira(overview.data.salary_received_kobo)],
      ]
    : []
  return (
    <>
      {overview.error && <Alert>{overview.error.message}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {figures.map(([label, value]) => (
          <Card key={label}>
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
          </Card>
        ))}
      </div>
      <div className="flex flex-wrap gap-3 text-sm">
        <Link to="/admin/users" className="rounded-lg border border-line bg-white px-4 py-2">
          Find a user →
        </Link>
        <Link to="/admin/payments" className="rounded-lg border border-line bg-white px-4 py-2">
          Salary payments →
        </Link>
        <Link to="/admin/audit" className="rounded-lg border border-line bg-white px-4 py-2">
          Audit log →
        </Link>
      </div>
    </>
  )
}
