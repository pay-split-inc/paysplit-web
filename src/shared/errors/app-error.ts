/** What the API said was wrong with one field of a form. */
export interface FieldProblem {
  field: string
  code: string
  message: string
}

/** An error the API described, or `unreachable` when it didn't answer properly. */
export class AppError extends Error {
  readonly code: string
  /** Only with the code `invalid_fields`. */
  readonly fields: FieldProblem[]

  constructor(code: string, message: string, fields: FieldProblem[] = []) {
    super(message)
    this.code = code
    this.fields = fields
  }
}
