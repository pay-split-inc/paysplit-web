import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  type AdminUser,
  type AuditEvent,
  type Overview,
  type PlatformPayment,
  type UserDetail,
  getOverview,
  getRun,
  getUser,
  listAudit,
  listPayments,
  listUsers,
  payIn,
} from '../infrastructure/admin-api'

export type { AdminUser, AuditEvent, Overview, PlatformPayment, UserDetail }

const ADMIN = ['admin'] as const

export function useOverview() {
  return useQuery({ queryKey: [...ADMIN, 'overview'], queryFn: getOverview })
}

export function useUsers(search: string) {
  return useQuery({ queryKey: [...ADMIN, 'users', search], queryFn: () => listUsers(search) })
}

/** Checked every few seconds while one of the user's payments is on its way. */
export function useUser(id: string) {
  return useQuery({
    queryKey: [...ADMIN, 'user', id],
    queryFn: () => getUser(id),
    refetchInterval: (query) =>
      query.state.data?.salary_payments.some((payment) => payment.status === 'pending') ||
      query.state.data?.split_runs.some((run) => run.status === 'pending')
        ? 5000
        : false,
  })
}

export function usePayIn(id: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (kobo: number) => payIn(id, kobo),
    onSuccess: () => client.invalidateQueries({ queryKey: ADMIN }),
  })
}

export function useRun(id: string) {
  return useQuery({ queryKey: [...ADMIN, 'run', id], queryFn: () => getRun(id) })
}

export function usePayments(status: '' | 'pending' | 'received' | 'failed') {
  return useQuery({ queryKey: [...ADMIN, 'payments', status], queryFn: () => listPayments(status) })
}

export function useAudit(event: string, email: string) {
  return useQuery({ queryKey: [...ADMIN, 'audit', event, email], queryFn: () => listAudit(event, email) })
}

const kycWords: Record<AdminUser['kyc_status'], string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  action_required: 'Action required',
  approved: 'Approved',
  rejected: 'Rejected',
}

export function kyc(status: AdminUser['kyc_status']) {
  const tone = status === 'approved' ? 'green' : status === 'rejected' ? 'red' : status === 'not_started' ? 'gray' : 'amber'
  return { words: kycWords[status], tone } as const
}

/** Why a user can't be paid in, or nothing if they can. */
export function notEligible(user: AdminUser): string | undefined {
  if (user.kyc_status !== 'approved') return 'KYC isn’t approved yet.'
  if (!user.has_salary_account) return 'No salary account has been opened yet.'
  return undefined
}
