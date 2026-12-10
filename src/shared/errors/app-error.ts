/** An error the API described, or `unreachable` when it didn't answer properly. */
export class AppError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.code = code
  }
}
