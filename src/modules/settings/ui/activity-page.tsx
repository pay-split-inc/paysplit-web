import { AppPage } from '@/modules/identity'
import { Card } from '@/shared/ui/card'
import { ActivityList } from './activity-list'

export function ActivityPage() {
  return (
    <AppPage title="Security activity">
      {() => (
        <Card>
          <p className="mb-2 text-sm text-muted">
            Everything that happened on your account recently: log-ins, failed attempts, sessions and password changes.
            If you see something you don't recognise, reset your password: that signs you out everywhere.
          </p>
          <ActivityList />
        </Card>
      )}
    </AppPage>
  )
}
