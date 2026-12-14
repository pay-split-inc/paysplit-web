import { type AnyRoute, createRoute } from '@tanstack/react-router'
import { ForgotPasswordDialog } from './ui/forgot-password-dialog'
import { LogInDialog } from './ui/log-in-dialog'
import { SignUpDialog } from './ui/sign-up-dialog'
import { VerifyEmailDialog } from './ui/verify-email-dialog'
import { WelcomeDialog } from './ui/welcome-dialog'

/** The sign-in steps. Each opens over `parent`'s page. */
export function identityRoutes<Parent extends AnyRoute>(parent: Parent) {
  const getParentRoute = () => parent
  return [
    createRoute({ getParentRoute, path: '/login', component: LogInDialog }),
    createRoute({ getParentRoute, path: '/forgot-password', component: ForgotPasswordDialog }),
    createRoute({ getParentRoute, path: '/register', component: SignUpDialog }),
    createRoute({ getParentRoute, path: '/verify-email', component: VerifyEmailDialog }),
    createRoute({ getParentRoute, path: '/welcome', component: WelcomeDialog }),
  ] as const
}
