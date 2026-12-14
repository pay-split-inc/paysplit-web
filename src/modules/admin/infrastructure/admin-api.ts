import { api, unwrap } from '@/shared/infrastructure/http'
import type { components } from '@/shared/infrastructure/schema.gen'

export type Overview = components['schemas']['AdminOverview']
export type AdminUser = components['schemas']['AdminUser']
export type UserDetail = components['schemas']['AdminUserDetail']
export type PlatformPayment = components['schemas']['PlatformSalaryPayments']['salary_payments'][number]
export type AuditEvent = components['schemas']['AdminAudit']['events'][number]
export type RunDetail = components['schemas']['SplitRunDetail']
export type SalaryPayment = components['schemas']['SalaryPayment']

const one = (id: string) => ({ params: { path: { id } } })

export function getOverview(): Promise<Overview> {
  return unwrap(api.GET('/v1/admin/overview'))
}

export async function listUsers(search: string): Promise<AdminUser[]> {
  const query = search.trim() ? { search: search.trim() } : {}
  return (await unwrap(api.GET('/v1/admin/users', { params: { query } }))).users
}

export function getUser(id: string): Promise<UserDetail> {
  return unwrap(api.GET('/v1/admin/users/{id}', one(id)))
}

export function payIn(id: string, amount_kobo: number): Promise<SalaryPayment> {
  return unwrap(api.POST('/v1/admin/users/{id}/test-payment', { ...one(id), body: { amount_kobo } }))
}

export function getRun(id: string): Promise<RunDetail> {
  return unwrap(api.GET('/v1/admin/split-runs/{id}', one(id)))
}

export async function listPayments(status: '' | 'pending' | 'received' | 'failed'): Promise<PlatformPayment[]> {
  const query = status ? { status } : {}
  return (await unwrap(api.GET('/v1/admin/salary-payments', { params: { query } }))).salary_payments
}

export async function listAudit(event: string, email: string): Promise<AuditEvent[]> {
  const query = { ...(event ? { event } : {}), ...(email.trim() ? { email: email.trim() } : {}) }
  return (await unwrap(api.GET('/v1/admin/audit', { params: { query } }))).events
}
