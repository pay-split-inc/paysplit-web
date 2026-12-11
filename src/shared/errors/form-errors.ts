import { AppError } from './app-error'

/** Each field's first problem, by name. */
export type FieldErrors = Partial<Record<string, string>>

/** Splits an API error into messages beside fields, and one for the whole form. */
export function fromApi(error: unknown): { fields: FieldErrors; form?: string } {
  if (!(error instanceof AppError)) return { fields: {}, form: 'Something went wrong. Try again.' }
  if (error.fields.length === 0) return { fields: {}, form: error.message }
  const fields: FieldErrors = {}
  for (const problem of error.fields) fields[problem.field] ??= problem.message
  return { fields }
}
