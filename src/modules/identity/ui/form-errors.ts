import { AppError } from '@/shared/errors/app-error'
import type { FieldErrors } from '../domain/sign-up'

/** Splits an API error into messages beside fields, and one for the whole form. */
export function fromApi(error: unknown): { fields: FieldErrors; form?: string } {
  if (!(error instanceof AppError)) return { fields: {}, form: 'Something went wrong. Try again.' }
  if (error.fields.length === 0) return { fields: {}, form: error.message }
  const fields: FieldErrors = {}
  for (const problem of error.fields) fields[problem.field] ??= problem.message
  return { fields }
}
