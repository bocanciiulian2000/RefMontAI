import Image from 'next/image'
import Link from 'next/link'
import type { ElementType } from 'react'
import {
  Banknote,
  CalendarCheck,
  ClipboardList,
  Home,
} from 'lucide-react'
import { HostApplicationsPaginatedTabs } from '@/components/admin/host-applications-paginated-tabs'
import { Footer } from '@/components/footer'
import { Header } from '@/components/header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getAdminDashboardStats, getRecentReservations } from '@/lib/admin-data'
import { requireAdminUser } from '@/lib/admin-auth'
import { getHostApplications } from '@/lib/host-applications'
import { getRefugeById } from '@/lib/approved-refuges'
import { getFirstName } from '@/lib/user-display'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const statusLabels: Record<string, string> = {
  pending: 'În review',
  approved: 'Aprobat',
  rejected: 'Respins',
  needs_changes: 'Modificări necesare',
  confirmed: 'Confirmată',
  cancelled: 'Anulată',
  completed: 'Completată',
}

const statusBadgeVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'secondary',
  approved: 'default',
  rejected: 'destructive',
  needs_changes: 'outline',
  confirmed: 'default',
  cancelled: 'outline',
  completed: 'default',
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('ro-RO', {
    style: 'currency',
    currency: 'RON',
    maximumFractionDigits: 0,
  }).format(value)
}

function formatDateTime(value: string | null) {
  if (!value) return 'Nerevizuit'

  return new Intl.DateTimeFormat('ro-RO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export default async function AdminDashboardPage() {
  const admin = await requireAdminUser('/dashboard/admin')
  const stats = getAdminDashboardStats()
  const hostApplications = getHostApplications()
  const recentReservations = getRecentReservations()

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 lg:px-8 lg:py-10">
        <div className="mb-6 flex flex-row items-start justify-between gap-4 lg:mb-8">
          <div>
            <p className="text-sm font-medium text-primary">Dashboard admin</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground lg:text-4xl">
              Salut, {getFirstName(admin.name)}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground lg:text-base">
              Aici vezi câștigurile, rezervările recente și cererile trimise de cei care vor să devină gazdă.
            </p>
          </div>
          <Button asChild variant="outline" className="hidden rounded-xl md:inline-flex">
            <Link href="/dashboard">Dashboard cont</Link>
          </Button>
        </div>

        <section className="grid gap-3 md:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          <StatCard
            title="Câștiguri"
            value={formatCurrency(stats.total_revenue)}
            description={`${formatCurrency(stats.pending_revenue)} în așteptare`}
            icon={Banknote}
          />
          <StatCard
            title="Rezervări active"
            value={String(stats.active_reservations)}
            description={`${stats.cancelled_reservations} anulate`}
            icon={CalendarCheck}
          />
          <StatCard
            title="Cereri gazdă"
            value={String(stats.total_applications)}
            description={`${stats.pending_applications} în review`}
            icon={Home}
          />
          <StatCard
            title="Locuri aprobate"
            value={String(stats.approved_applications)}
            description="Apar în lista de refugii"
            icon={ClipboardList}
          />
        </section>

        <Tabs defaultValue="reservations" className="mt-6 gap-4 lg:mt-8">
          <TabsList className="h-auto w-full justify-start overflow-x-auto rounded-2xl bg-muted p-1 md:w-fit">
            <TabsTrigger value="reservations" className="rounded-xl px-4 py-2">
              Rezervări recente
            </TabsTrigger>
            <TabsTrigger value="host-applications" className="rounded-xl px-4 py-2">
              Locuri propuse de gazde
              <span className="ml-1 rounded-full bg-background px-2 py-0.5 text-xs text-muted-foreground">
                {hostApplications.length}
              </span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="host-applications">
            <section className="rounded-2xl border border-border bg-card p-4 shadow-sm lg:rounded-3xl lg:p-6">
          <div className="mb-5 flex flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-foreground">Locuri propuse de gazde</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Review pentru cererile trimise prin butonul Devino gazdă.
              </p>
            </div>
            <Badge variant="secondary">{stats.pending_applications} în review</Badge>
          </div>

          <HostApplicationsPaginatedTabs applications={hostApplications} />
            </section>
          </TabsContent>

          <TabsContent value="reservations">
            <section className="rounded-2xl border border-border bg-card p-4 shadow-sm lg:rounded-3xl lg:p-6">
          <div className="mb-5 flex flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-foreground">Rezervări recente</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Câștigurile sunt calculate din rezervările care nu sunt anulate.
              </p>
            </div>
            <Badge variant="secondary">{recentReservations.length} afișate</Badge>
          </div>

          {recentReservations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="py-3 pr-4 font-medium">Client</th>
                    <th className="py-3 pr-4 font-medium">Refugiu</th>
                    <th className="py-3 pr-4 font-medium">Data</th>
                    <th className="py-3 pr-4 font-medium">Persoane</th>
                    <th className="py-3 pr-4 font-medium">Status</th>
                    <th className="py-3 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentReservations.map((reservation) => {
                    const refuge = getRefugeById(reservation.refuge_id)

                    return (
                      <tr key={reservation.id}>
                        <td className="py-4 pr-4">
                          <p className="font-medium text-foreground">{getFirstName(reservation.user_name)}</p>
                          <p className="text-xs text-muted-foreground">{reservation.user_email}</p>
                        </td>
                        <td className="py-4 pr-4 text-foreground">
                          {refuge ? refuge.name : reservation.refuge_id}
                        </td>
                        <td className="py-4 pr-4 text-muted-foreground">{reservation.arrival_date}</td>
                        <td className="py-4 pr-4 text-muted-foreground">{reservation.guests}</td>
                        <td className="py-4 pr-4">
                          <Badge variant={statusBadgeVariants[reservation.status] || 'secondary'}>
                            {statusLabels[reservation.status] || reservation.status}
                          </Badge>
                        </td>
                        <td className="py-4 text-right font-semibold text-foreground">
                          {formatCurrency(reservation.total_price)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-background p-8 text-center text-sm text-muted-foreground">
              Nu există rezervări încă.
            </div>
          )}
            </section>
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>
  )
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string
  value: string
  description: string
  icon: ElementType
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm lg:rounded-3xl lg:p-5">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-sm text-muted-foreground">{title}</p>
      <p className="mt-1 text-2xl font-bold text-foreground">{value}</p>
      <p className="mt-2 text-xs text-muted-foreground">{description}</p>
    </div>
  )
}
