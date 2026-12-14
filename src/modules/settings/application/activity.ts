import { useQuery } from '@tanstack/react-query'
import { type AccountEvent, getActivity } from '../infrastructure/activity-api'

export type { AccountEvent }

export function useActivity() {
  return useQuery({ queryKey: ['activity'], queryFn: getActivity })
}

const words: Record<AccountEvent['event'], string> = {
  registration_started: 'Signed up',
  verification_sent: 'Verification code sent',
  email_verified: 'Email verified',
  login_success: 'Logged in',
  login_failure: 'Failed log-in attempt',
  lockout: 'Locked after too many failed attempts',
  session_created: 'New session started',
  session_revoked: 'Session ended',
  logout: 'Logged out',
  logout_all: 'Logged out everywhere',
  refresh_reuse_detected: 'Stolen sign-in caught: session ended',
  password_changed: 'Password changed',
  password_reset_requested: 'Password reset requested',
  password_reset_completed: 'Password reset',
  user_status_changed: 'Account status changed',
  admin_viewed_user: 'An administrator viewed the account',
  admin_test_payment: 'An administrator paid in a test salary',
}

/** What happened, in words. */
export function describe(event: AccountEvent): string {
  return words[event.event]
}

/** An event's name in words, for any event type. */
export function eventName(kind: string): string {
  return (words as Record<string, string>)[kind] ?? kind.replaceAll('_', ' ')
}

export const eventKinds = Object.keys(words)

/** Worth a second look: a failure, a lock, or a caught token. */
export function isWarning(event: AccountEvent): boolean {
  return event.outcome !== 'success' || event.event === 'lockout' || event.event === 'refresh_reuse_detected'
}

/** "Chrome on Windows", from what the browser said about itself. */
export function device(userAgent: string | null): string {
  if (!userAgent) return 'Unknown device'
  const browser = /Edg\//.test(userAgent)
    ? 'Edge'
    : /OPR\//.test(userAgent)
      ? 'Opera'
      : /Firefox\//.test(userAgent)
        ? 'Firefox'
        : /Chrome\//.test(userAgent)
          ? 'Chrome'
          : /Safari\//.test(userAgent)
            ? 'Safari'
            : undefined
  const system = /Android/.test(userAgent)
    ? 'Android'
    : /iPhone|iPad/.test(userAgent)
      ? 'iOS'
      : /Windows/.test(userAgent)
        ? 'Windows'
        : /Mac OS X|Macintosh/.test(userAgent)
          ? 'macOS'
          : /Linux/.test(userAgent)
            ? 'Linux'
            : undefined
  if (browser && system) return `${browser} on ${system}`
  return browser ?? system ?? userAgent.slice(0, 40)
}
