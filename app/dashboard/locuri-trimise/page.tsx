import Image from 'next/image'
import Link from 'next/link'
import { Home, MapPin, Phone, Users } from 'lucide-react'
import { AccountPageShell } from '@/components/account/account-page-shell'
import { HostApplicationRevisionForm } from '@/components/host/host-application-revision-form'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { requireCurrentUser } from '@/lib/current-user'
import {
  getHostApplicationPhotos,
  getHostApplicationsForUser,
  splitAmenities,
} from '@/lib/host-applications'
import { amenityOptions, mountainRanges } from '@/lib/refuges-data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const statusLabels: Record<string, string> = {
  pending: 'În revizuire',
  needs_changes: 'Modificări necesare',
  approved: 'Aprobat',
  rejected: 'Respins',
}

const statusBadgeVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'secondary',
  needs_changes: 'outline',
  approved: 'default',
  rejected: 'destructive',
}

function formatDateTime(value: string | null) {
  if (!value) return null

  return new Intl.DateTimeFormat('ro-RO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export default async function SubmittedHostPlacesPage() {
  const user = await requireCurrentUser('/dashboard/locuri-trimise')
  const applications = getHostApplicationsForUser(user.id)

  return (
    <AccountPageShell
      user={user}
      title="Locurile trimise"
      description="Aici vezi cererile tale de gazdă, statusul lor și ce trebuie modificat când o cerere este respinsă temporar."
    >
      <section className="rounded-2xl border border-border bg-card p-4 shadow-sm lg:rounded-3xl lg:p-6">
        <div className="mb-5 flex flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Cererile tale</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Cererile aprobate apar automat în lista de refugii.
            </p>
          </div>
          <Button asChild className="rounded-xl">
            <Link href="/devino-gazda">Adaugă loc nou</Link>
          </Button>
        </div>

        {applications.length > 0 ? (
          <div className="space-y-4">
            {applications.map((application) => {
              const photos = getHostApplicationPhotos(application)
              const amenities = splitAmenities(application.amenities)

              return (
                <article key={application.id} className="rounded-2xl border border-border bg-background p-4 lg:p-5">
                  <div className="grid gap-4 lg:grid-cols-[190px_1fr]">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                      <Image
                        src={photos[0] || '/placeholder.jpg'}
                        alt={application.place_name}
                        fill
                        sizes="(min-width: 1024px) 190px, 100vw"
                        className="object-cover"
                      />
                      {photos.length > 1 ? (
                        <span className="absolute bottom-2 right-2 rounded-full bg-card/90 px-2 py-1 text-xs font-medium text-foreground">
                          {photos.length} poze
                        </span>
                      ) : null}
                    </div>

                    <div className="min-w-0">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <Badge variant={statusBadgeVariants[application.status] || 'secondary'}>
                          {statusLabels[application.status] || application.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          Trimis la {formatDateTime(application.created_at)}
                        </span>
                      </div>

                      <h3 className="text-lg font-semibold text-foreground">{application.place_name}</h3>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {application.mountain_range}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {application.capacity} locuri
                        </span>
                        <span>
                          {application.price_per_night || 0} RON/noapte
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-4 w-4" />
                          {application.phone}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {amenities.map((amenity) => (
                          <span key={amenity} className="rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground">
                            {amenity}
                          </span>
                        ))}
                      </div>

                      {application.review_reason ? (
                        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                          <p className="font-semibold">Ce trebuie modificat</p>
                          <p className="mt-1 leading-6">{application.review_reason}</p>
                        </div>
                      ) : null}

                      {application.status === 'needs_changes' ? (
                        <HostApplicationRevisionForm
                          application={application}
                          mountainRanges={mountainRanges}
                          amenityOptions={amenityOptions}
                        />
                      ) : null}

                      {application.status === 'approved' ? (
                        <Button asChild variant="outline" className="mt-4 rounded-xl">
                          <Link href={`/refugii/gazda-${application.id}`}>Vezi refugiul public</Link>
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-background p-10 text-center">
            <Home className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
            <h3 className="font-semibold text-foreground">Nu ai trimis niciun loc încă</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Trimite primul loc de refugiu pentru revizuire și aprobare.
            </p>
          </div>
        )}
      </section>
    </AccountPageShell>
  )
}
