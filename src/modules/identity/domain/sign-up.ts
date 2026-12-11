import { z } from 'zod'

/** The API's default. It has the final say, and its message is shown if it disagrees. */
export const PASSWORD_MIN = 12

const name = z.string().trim().min(1, 'Fill this in.').max(100, 'Use at most 100 characters.')

export const signUpForm = z
  .object({
    first_name: name,
    last_name: name,
    email: z.email('Enter a valid email address.').max(254),
    password: z
      .string()
      .min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters.`)
      .max(128, 'That password is too long.'),
    confirm_password: z.string(),
  })
  .refine((form) => form.password === form.confirm_password, {
    path: ['confirm_password'],
    message: "The passwords don't match.",
  })

export const logInForm = z.object({
  email: z.email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
})

export const codeForm = z.object({
  code: z.string().regex(/^[0-9]{6}$/, 'Enter the 6 digits from the email.'),
})

/** Each field's first problem, by name. */
export type FieldErrors = Partial<Record<string, string>>

export function check<T>(schema: z.ZodType<T>, values: unknown): { data?: T; errors: FieldErrors } {
  const result = schema.safeParse(values)
  if (result.success) return { data: result.data, errors: {} }
  const errors: FieldErrors = {}
  for (const issue of result.error.issues) {
    const field = String(issue.path[0])
    errors[field] ??= issue.message
  }
  return { errors }
}
