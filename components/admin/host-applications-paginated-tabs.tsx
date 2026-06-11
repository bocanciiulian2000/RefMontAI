'use client'

import Image from 'next/image'
import { useEffect, useMemo, useState } from 'react'
import { Eye, Home, Mail, MapPin, Phone, Users } from 'lucide-react'
import { HostApplicationReviewActions } from '@/components/admin/host-application-review-actions'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from '@/components/ui/pagination'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { HostApplicationWithUser } from '@/lib/host-applications'
import { getFirstName } from '@/lib/user-display'

const ITEMS_PER_PAGE = 6

const statusLabels: Record<string, string> = {
  pending: 'În review',
  approved: 'Aprobat',
  rejected: 'Respins',
  needs_changes: 'Modificări necesare',
}

const statusBadgeVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'secondary',
  approved: 'default',
  rejected: 'destructive',
  needs_changes: 'outline',
}

const tabConfig = [
  {
    value: 'pending',
    label: 'De verificat',
    emptyTitle: 'Nu există cereri de verificat',
    emptyDescription: 'Cererile noi trimise de gazde vor apărea aici.',
  },
  {
    value: 'needs_changes',
    label: 'Necesită modificări',
    emptyTitle: 'Nu există cereri care necesită modificări',
    emptyDescription: 'Cererile respinse temporar vor sta aici până când utilizatorul le retrimite.',
  },
  {
    value: 'approved',
    label: 'Acceptate',
    emptyTitle: 'Nu există locuri acceptate',
    emptyDescription: 'Locurile aprobate vor apărea aici și în lista publică de refugii.',
  },
  {
    value: 'rejected',
    label: 'Respinse',
    emptyTitle: 'Nu există locuri respinse',
    emptyDescription: 'Cererile respinse definitiv vor apărea aici, fără acțiuni suplimentare.',
  },
] as const

function formatDateTime(value: string | null) {
  if (!value) return 'Nerevizuit'

  return new Intl.DateTimeFormat('ro-RO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function getApplicationPhotos(application: Pick<HostApplicationWithUser, 'photo_url' | 'photo_urls'>) {
  if (application.photo_urls) {
    try {
      const photos = JSON.parse(application.photo_urls)
      if (Array.isArray(photos)) {
        const validPhotos = photos.filter((photo): photo is string => typeof photo === 'string' && photo.length > 0)
        if (validPhotos.length > 0) return validPhotos
      }
    } catch {
      // Fall back to the single-photo field below.
    }
  }

  return application.photo_url ? [application.photo_url] : []
}

function splitAmenities(amenities: string) {
  return amenities
    .split(/[\n,]+/)
    .map((amenity) => amenity.trim())
    .filter(Boolean)
}

export function HostApplicationsPaginatedTabs({
  applications,
}: {
  applications: HostApplicationWithUser[]
}) {
  const [activeTab, setActiveTab] = useState<(typeof tabConfig)[number]['value']>('pending')
  const [pagesByTab, setPagesByTab] = useState<Record<string, number>>({})

  const applicationsByStatus = useMemo(() => {
    return tabConfig.reduce<Record<string, HostApplicationWithUser[]>>((groups, tab) => {
      groups[tab.value] = applications.filter((application) => application.status === tab.value)
      return groups
    }, {})
  }, [applications])

  const activeApplications = applicationsByStatus[activeTab] || []
  const activePage = pagesByTab[activeTab] || 1
  const pageCount = Math.max(1, Math.ceil(activeApplications.length / ITEMS_PER_PAGE))
  const currentPage = Math.min(activePage, pageCount)
  const visibleApplications = activeApplications.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  )
  const activeTabConfig = tabConfig.find((tab) => tab.value === activeTab) || tabConfig[0]

  useEffect(() => {
    if (activePage > pageCount) {
      setPagesByTab((currentPages) => ({ ...currentPages, [activeTab]: pageCount }))
    }
  }, [activePage, activeTab, pageCount])

  const setPage = (page: number) => {
    setPagesByTab((currentPages) => ({
      ...currentPages,
      [activeTab]: Math.min(Math.max(page, 1), pageCount),
    }))
  }

  return (
    <Tabs
      value={activeTab}
      onValueChange={(value) => setActiveTab(value as typeof activeTab)}
      className="gap-4"
    >
      <TabsList className="h-auto w-full justify-start overflow-x-auto rounded-2xl bg-muted p-1">
        {tabConfig.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value} className="rounded-xl px-4 py-2">
            {tab.label}
            <span className="ml-1 rounded-full bg-background px-2 py-0.5 text-xs text-muted-foreground">
              {applicationsByStatus[tab.value]?.length || 0}
            </span>
          </TabsTrigger>
        ))}
      </TabsList>

      {tabConfig.map((tab) => (
        <TabsContent key={tab.value} value={tab.value}>
          <HostApplicationsList
            applications={visibleApplications}
            emptyTitle={activeTabConfig.emptyTitle}
            emptyDescription={activeTabConfig.emptyDescription}
          />
          {activeApplications.length > ITEMS_PER_PAGE ? (
            <HostApplicationsPagination
              currentPage={currentPage}
              pageCount={pageCount}
              totalItems={activeApplications.length}
              onPageChange={setPage}
            />
          ) : null}
        </TabsContent>
      ))}
    </Tabs>
  )
}

function HostApplicationsList({
  applications,
  emptyTitle,
  emptyDescription,
}: {
  applications: HostApplicationWithUser[]
  emptyTitle: string
  emptyDescription: string
}) {
  if (applications.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-background p-10 text-center">
        <Home className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
        <h3 className="font-semibold text-foreground">{emptyTitle}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{emptyDescription}</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {applications.map((application) => (
        <HostApplicationCard key={application.id} application={application} />
      ))}
    </div>
  )
}

function HostApplicationCard({ application }: { application: HostApplicationWithUser }) {
  const amenities = splitAmenities(application.amenities)
  const photos = getApplicationPhotos(application)

  return (
    <article className="grid gap-4 rounded-2xl border border-border bg-background p-4 lg:grid-cols-[220px_1fr_auto] lg:p-5">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
        <Image
          src={photos[0] || application.photo_url || '/placeholder.jpg'}
          alt={application.place_name}
          fill
          sizes="(min-width: 1024px) 220px, 100vw"
          className="object-cover"
        />
        {photos.length > 1 ? (
          <div className="absolute bottom-2 right-2 rounded-full bg-card/90 px-2 py-1 text-xs font-medium text-foreground backdrop-blur">
            {photos.length} poze
          </div>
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
          <span className="inline-flex items-center gap-1">
            <Phone className="h-4 w-4" />
            {application.phone}
          </span>
          <span>{application.price_per_night || 0} RON/noapte</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {amenities.slice(0, 6).map((amenity) => (
            <span
              key={amenity}
              className="rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground"
            >
              {amenity}
            </span>
          ))}
        </div>

        {photos.length > 1 ? (
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {photos.slice(1, 5).map((photo, index) => (
              <div key={photo} className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                <Image
                  src={photo}
                  alt={`${application.place_name} ${index + 2}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        ) : null}

        <div className="mt-4 rounded-2xl border border-border bg-card/60 p-3 text-sm">
          <p className="font-medium text-foreground">{getFirstName(application.user_name)}</p>
          <p className="mt-1 inline-flex items-center gap-1 text-muted-foreground">
            <Mail className="h-4 w-4" />
            {application.user_email}
          </p>
        </div>
      </div>

      <div className="min-w-36 lg:text-right">
        <p className="mb-3 text-xs text-muted-foreground">
          Review: {formatDateTime(application.reviewed_at)}
        </p>
        <HostApplicationDetailsDialog application={application} />
        <HostApplicationReviewActions applicationId={application.id} status={application.status} />
      </div>
    </article>
  )
}

function HostApplicationDetailsDialog({ application }: { application: HostApplicationWithUser }) {
  const amenities = splitAmenities(application.amenities)
  const photos = getApplicationPhotos(application)

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="mb-2 w-full rounded-xl lg:w-auto">
          <Eye className="h-4 w-4" />
          Vezi mai multe detalii
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{application.place_name}</DialogTitle>
          <DialogDescription>
            Detalii trimise de gazdă pentru verificare înainte de aprobare sau respingere.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {photos.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {photos.map((photo, index) => (
                <div key={photo} className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                  <Image
                    src={photo}
                    alt={`${application.place_name} ${index + 1}`}
                    fill
                    sizes="(min-width: 640px) 360px, 100vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          ) : null}

          <div className="grid gap-3 text-sm md:grid-cols-2">
            <DetailItem label="Status" value={statusLabels[application.status] || application.status} />
            <DetailItem label="Gazdă" value={`${getFirstName(application.user_name)} · ${application.user_email}`} />
            <DetailItem label="Locație" value={application.mountain_range} />
            <DetailItem label="Capacitate" value={`${application.capacity} locuri`} />
            <DetailItem label="Preț pe noapte" value={`${application.price_per_night || 0} RON`} />
            <DetailItem label="Telefon" value={application.phone} />
            <DetailItem label="Trimis la" value={formatDateTime(application.created_at)} />
          </div>

          <section className="rounded-2xl border border-border bg-background p-4">
            <h3 className="text-sm font-semibold text-foreground">Descrierea locului</h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted-foreground">
              {application.description?.trim() || 'Gazda nu a adăugat încă o descriere.'}
            </p>
          </section>

          <section className="rounded-2xl border border-border bg-background p-4">
            <h3 className="text-sm font-semibold text-foreground">Facilități oferite</h3>
            {amenities.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {amenities.map((amenity) => (
                  <span key={amenity} className="rounded-full bg-secondary px-3 py-1.5 text-xs text-secondary-foreground">
                    {amenity}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">Nu sunt facilități trimise.</p>
            )}
          </section>

          {application.review_reason ? (
            <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <h3 className="text-sm font-semibold text-amber-900">Motiv review</h3>
              <p className="mt-2 text-sm leading-6 text-amber-800">{application.review_reason}</p>
            </section>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-background p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-medium text-foreground">{value}</p>
    </div>
  )
}

function HostApplicationsPagination({
  currentPage,
  pageCount,
  totalItems,
  onPageChange,
}: {
  currentPage: number
  pageCount: number
  totalItems: number
  onPageChange: (page: number) => void
}) {
  return (
    <div className="mt-5 flex flex-col items-center justify-between gap-3 border-t border-border pt-4 text-sm text-muted-foreground md:flex-row">
      <p>
        Pagina {currentPage} din {pageCount}, {totalItems} locații
      </p>
      <Pagination className="mx-0 w-auto">
        <PaginationContent>
          <PaginationItem>
            <PaginationLink
              href="#"
              size="default"
              aria-label="Pagina anterioară"
              className="px-3"
              onClick={(event) => {
                event.preventDefault()
                onPageChange(currentPage - 1)
              }}
            >
              Înapoi
            </PaginationLink>
          </PaginationItem>
          {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => (
            <PaginationItem key={page}>
              <PaginationLink
                href="#"
                isActive={page === currentPage}
                onClick={(event) => {
                  event.preventDefault()
                  onPageChange(page)
                }}
              >
                {page}
              </PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationLink
              href="#"
              size="default"
              aria-label="Pagina următoare"
              className="px-3"
              onClick={(event) => {
                event.preventDefault()
                onPageChange(currentPage + 1)
              }}
            >
              Înainte
            </PaginationLink>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
