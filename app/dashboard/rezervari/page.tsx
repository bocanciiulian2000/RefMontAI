import Link from 'next/link'
import { CalendarDays, Clock3, MapPin, Mountain, ReceiptText, Users } from 'lucide-react'
import { AccountPageShell } from '@/components/account/account-page-shell'
import { CancelReservationButton } from '@/components/reservations/cancel-reservation-button'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { requireCurrentUser } from '@/lib/current-user'
import { getReservationsForUser } from '@/lib/user-data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const statusLabels: Record<string, string> = {
  pending: 'În așteptare',
  confirmed: 'Confirmată',
  cancelled: 'Anulată',
  completed: 'Completată',
}

const statusBadgeVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'secondary',
  confirmed: 'default',
  cancelled: 'outline',
  completed: 'default',
}

function formatDateTime(value: string | null) {
  if (!value) return null

  return new Intl.DateTimeFormat('ro-RO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export default async function ReservationsPage() {
  const user = await requireCurrentUser('/dashboard/rezervari')
  const reservations = getReservationsForUser(user.id)

  return (
    <AccountPageShell
      user={user}
      title="Rezervările tale"
      description="Aici apar cererile trimise pentru refugii. Rezervarea este gândită pentru o singură zi de check-in."
    >
      <section className="rounded-2xl border border-border bg-card p-4 shadow-sm lg:rounded-3xl lg:p-6">
        <div className="mb-4 flex flex-row items-center justify-between gap-3 lg:mb-6">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Cererile trimise</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Rezervările din trecut sunt marcate automat ca finalizate.
            </p>
          </div>
          <Button asChild variant="outline" className="rounded-xl">
            <Link href="/refugii">Caută refugii</Link>
          </Button>
        </div>

        {reservations.length > 0 ? (
          <div className="space-y-4">
            {reservations.map((reservation) => (
              <article
                key={reservation.id}
                className="rounded-2xl border border-border bg-background p-4 lg:p-5"
              >
                <div className="flex flex-row items-start justify-between gap-4">
                  <div>
                    <Link
                      href={`/refugii/${reservation.refuge.id}`}
                      className="text-lg font-semibold text-foreground hover:text-primary"
                    >
                      {reservation.refuge.name}
                    </Link>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground md:mt-3 md:gap-3 md:text-sm">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {reservation.refuge.mountainRange}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-4 w-4" />
                        {reservation.arrival_date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        {reservation.guests} {reservation.guests === 1 ? 'persoană' : 'persoane'}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2 md:gap-3">
                    <Badge variant={statusBadgeVariants[reservation.status] || 'secondary'}>
                      {statusLabels[reservation.status] || reservation.status}
                    </Badge>
                    <p className="mt-3 text-lg font-bold text-foreground">{reservation.total_price} RON</p>
                    {reservation.status === 'pending' || reservation.status === 'confirmed' ? (
                      <CancelReservationButton reservationId={reservation.id} />
                    ) : null}
                  </div>
                </div>

                <details className="mt-4 rounded-2xl border border-border bg-card/50 p-3 md:mt-5 md:p-4">
                  <summary className="cursor-pointer text-sm font-medium text-foreground">
                    Mai multe detalii
                  </summary>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-sm md:mt-4 md:gap-3 lg:grid-cols-4">
                    <div className="rounded-xl border border-border bg-background p-3">
                      <Clock3 className="mb-2 h-4 w-4 text-primary" />
                      <p className="text-xs text-muted-foreground">Cerere trimisă</p>
                      <p className="mt-1 font-medium text-foreground">
                        {formatDateTime(reservation.created_at)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-border bg-background p-3">
                      <ReceiptText className="mb-2 h-4 w-4 text-primary" />
                      <p className="text-xs text-muted-foreground">ID rezervare</p>
                      <p className="mt-1 break-all text-xs font-medium text-foreground md:text-sm">{reservation.id}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-background p-3">
                      <Mountain className="mb-2 h-4 w-4 text-primary" />
                      <p className="text-xs text-muted-foreground">Altitudine</p>
                      <p className="mt-1 font-medium text-foreground">{reservation.refuge.altitude} m</p>
                    </div>
                    <div className="rounded-xl border border-border bg-background p-3">
                      <Users className="mb-2 h-4 w-4 text-primary" />
                      <p className="text-xs text-muted-foreground">Capacitate refugiu</p>
                      <p className="mt-1 font-medium text-foreground">{reservation.refuge.capacity} locuri</p>
                    </div>
                  </div>
                  {reservation.cancelled_at ? (
                    <p className="mt-4 rounded-xl bg-secondary px-3 py-2 text-sm text-muted-foreground">
                      Anulată la {formatDateTime(reservation.cancelled_at)}.
                    </p>
                  ) : null}
                  {reservation.status === 'completed' ? (
                    <p className="mt-4 rounded-xl bg-accent/10 px-3 py-2 text-sm text-foreground">
                      Rezervare completată. Nu mai poate fi anulată.
                    </p>
                  ) : null}
                </details>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-background p-10 text-center">
            <Mountain className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
            <h3 className="font-semibold text-foreground">Nu ai rezervări încă</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Alege un refugiu și trimite prima cerere de rezervare.
            </p>
          </div>
        )}
      </section>
    </AccountPageShell>
  )
}
