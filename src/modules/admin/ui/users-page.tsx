import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Alert } from '@/shared/ui/alert'
import { Badge, Card } from '@/shared/ui/card'
import { kyc, useUsers } from '../application/admin'
import { AdminPage } from './admin-page'

const when = new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium' })

export function UsersPage() {
  return <AdminPage title="Users">{() => <Users />}</AdminPage>
}

function Users() {
  const [typed, setTyped] = useState('')
  const [search, setSearch] = useState('')
  const users = useUsers(search)
  return (
    <>
      <form
        className="flex gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          setSearch(typed)
        }}
      >
        <input
          type="search"
          aria-label="Search users"
          placeholder="Search by email or name"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          className="h-11 w-full max-w-md rounded-lg border border-line bg-white px-3"
        />
        <button type="submit" className="rounded-lg bg-brand-500 px-4 text-sm font-medium text-white">
          Search
        </button>
      </form>
      <Card>
        {users.isPending && <p className="text-muted">Loading…</p>}
        {users.error && <Alert>{users.error.message}</Alert>}
        {users.data?.length === 0 && <p className="text-muted">No users match.</p>}
        {!!users.data?.length && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted">
                <tr className="border-b border-line">
                  <th className="py-2 font-normal">User</th>
                  <th className="py-2 font-normal">Account</th>
                  <th className="py-2 font-normal">KYC</th>
                  <th className="py-2 font-normal">Salary account</th>
                  <th className="py-2 font-normal">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.data.map((user) => {
                  const status = kyc(user.kyc_status)
                  return (
                    <tr key={user.id} className="border-b border-line last:border-0">
                      <td className="py-2.5">
                        <Link to="/admin/users/$id" params={{ id: user.id }} className="font-medium text-brand-600 hover:underline">
                          {user.first_name} {user.last_name}
                        </Link>
                        <span className="block text-muted">{user.email}</span>
                      </td>
                      <td className="py-2.5 capitalize">{user.status}</td>
                      <td className="py-2.5">
                        <Badge tone={status.tone}>{status.words}</Badge>
                      </td>
                      <td className="py-2.5">{user.has_salary_account ? 'Open' : '—'}</td>
                      <td className="py-2.5 text-muted">{when.format(new Date(user.created_at))}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  )
}
