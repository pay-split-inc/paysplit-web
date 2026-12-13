import { AppPage } from '@/modules/identity'
import { RunHistory } from '@/modules/splitting'
import { Card } from '@/shared/ui/card'
import { ExportButton } from './export-button'
import { TransactionsTable } from './transactions-table'

export function TransactionsPage() {
  return (
    <AppPage title="Transactions" action={<ExportButton />}>
      {() => (
        <>
          <Card title="All activity">
            <TransactionsTable />
          </Card>
          <Card title="Splits">
            <RunHistory />
          </Card>
        </>
      )}
    </AppPage>
  )
}
