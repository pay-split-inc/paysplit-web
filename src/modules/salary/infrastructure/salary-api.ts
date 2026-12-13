import { AppError } from '@/shared/errors/app-error'
import { api, unwrap } from '@/shared/infrastructure/http'
import type { components } from '@/shared/infrastructure/schema.gen'

export type SalaryAccount = components['schemas']['SalaryAccount']
export type SalaryPayment = components['schemas']['SalaryPayment']

/** `null` until it's opened. */
export async function getSalaryAccount(): Promise<SalaryAccount | null> {
  try {
    return await unwrap(api.GET('/v1/salary-account'))
  } catch (error) {
    if (error instanceof AppError && error.code === 'not_found') return null
    throw error
  }
}

/** `bvn` is only needed when KYC was done with a NIN. */
export function openSalaryAccount(bvn?: string): Promise<SalaryAccount> {
  return unwrap(api.POST('/v1/salary-account', { body: bvn ? { bvn } : {} }))
}

export function startTestPayment(amount_kobo: number): Promise<SalaryPayment> {
  return unwrap(api.POST('/v1/salary-payments/test', { body: { amount_kobo } }))
}

export async function listPayments(): Promise<SalaryPayment[]> {
  return (await unwrap(api.GET('/v1/salary-payments'))).payments
}

/** `null` clears it. */
export function setPayDay(day: number | null): Promise<SalaryAccount> {
  return unwrap(api.PUT('/v1/salary-account/pay-day', { body: { day } }))
}
