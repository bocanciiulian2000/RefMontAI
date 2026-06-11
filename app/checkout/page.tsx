import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronRight,
  MapPin,
  ShieldCheck,
  Users,
  WalletCards,
} from 'lucide-react'
import { CheckoutConfirmButton } from '@/components/checkout/checkout-confirm-button'
import { Footer } from '@/components/footer'
import { Header } from '@/components/header'
import { Button } from '@/components/ui/button'
import { requireCurrentUser } from '@/lib/current-user'
import { isPastRoDate, parseRoDate } from '@/lib/date'
import { getRefugeById } from '@/lib/approved-refuges'
import { getReservationAvailability } from '@/lib/user-data'
import { getFirstName } from '@/lib/user-display'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

type CheckoutSearchParams = Record<string, string | string[] | undefined>

interface CheckoutPageProps {
  searchParams: Promise<CheckoutSearchParams>
}

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function buildCheckoutNext(input: {
  refugeId?: string
  date?: string
  guests?: string
}) {
  const params = new URLSearchParams()

  if (input.refugeId) params.set('refugeId', input.refugeId)
  if (input.date) params.set('date', input.date)
  if (input.guests) params.set('guests', input.guests)

  const query = params.toString()
  return query ? `/checkout?${query}` : '/checkout'
}

function CheckoutIssue({
  title,
  description,
  href = '/refugii',
  action = 'Înapoi la refugii',
}: {
  title: string
  description: string
  href?: string
  action?: string
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-12 lg:px-8">
        <section className="w-full rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Calendar className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
            {description}
          </p>
          <Button asChild className="mt-6 rounded-xl">
            <Link href={href}>{action}</Link>
          </Button>
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const params = await searchParams
  const refugeId = firstParam(params.refugeId)
  const date = firstParam(params.date)
  const guestsParam = firstParam(params.guests)
  const loginNext = buildCheckoutNext({ refugeId, date, guests: guestsParam })
  const user = await requireCurrentUser(loginNext)
  const displayName = getFirstName(user.name)

  const refuge = refugeId ? getRefugeById(refugeId) : undefined

  if (!refuge) {
    return (
      <CheckoutIssue
        title="Nu am găsit refugiul pentru checkout"
        description="Alege din nou refugiul dorit, data de check-in și numărul de persoane."
      />
    )
  }

  if (!date || !parseRoDate(date) || isPastRoDate(date)) {
    return (
      <CheckoutIssue
        title="Alege o dată validă"
        description="Rezervările RefMontAI sunt disponibile doar pentru date viitoare, în format dd/mm/yyyy."
        href={`/refugii/${refuge.id}`}
        action="Alege data"
      />
    )
  }

  const guests = Number(guestsParam || '1')

  if (!Number.isInteger(guests) || guests < 1 || guests > refuge.capacity) {
    return (
      <CheckoutIssue
        title="Numărul de persoane nu se potrivește"
        description={`Acest refugiu poate primi maximum ${refuge.capacity} ${
          refuge.capacity === 1 ? 'persoană' : 'persoane'
        } pentru o rezervare.`}
        href={`/refugii/${refuge.id}`}
        action="Modifică persoanele"
      />
    )
  }

  const availability = getReservationAvailability(refuge.id, date)

  if (guests > availability.availableGuests) {
    return (
      <CheckoutIssue
        title="Nu mai sunt suficiente locuri"
        description={
          availability.availableGuests > 0
            ? `Pentru ${date}, la ${refuge.name}, mai sunt disponibile doar ${availability.availableGuests} ${
                availability.availableGuests === 1 ? 'loc' : 'locuri'
              }. Alege un număr mai mic de persoane sau o altă dată.`
            : `Pentru ${date}, la ${refuge.name}, nu mai sunt locuri disponibile. Alege altă dată.`
        }
        href={`/refugii/${refuge.id}`}
        action="Modifică rezervarea"
      />
    )
  }

  const totalPrice = refuge.pricePerNight * guests

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 lg:px-8 lg:py-8">
        <nav className="mb-4 flex flex-wrap items-center gap-2 text-xs md:text-sm lg:mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground">
            Acasă
          </Link>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          <Link href="/refugii" className="text-muted-foreground hover:text-foreground">
            Refugii
          </Link>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          <Link href={`/refugii/${refuge.id}`} className="text-muted-foreground hover:text-foreground">
            {refuge.name}
          </Link>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          <span className="text-foreground">Checkout</span>
        </nav>

        <Link
          href={`/refugii/${refuge.id}`}
          className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground lg:mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Înapoi la refugiu
        </Link>

        <div className="mb-5 max-w-3xl lg:mb-8">
          <p className="text-sm font-medium text-primary">Checkout RefMontAI</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground lg:mt-2 lg:text-4xl">
            Finalizează cererea de rezervare
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground lg:text-base">
            Confirmi o cerere pentru 1 zi. RefMontAI o salvează în contul tău, iar statusul rămâne
            în așteptare până la verificare.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-8">
          <section className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card shadow-sm lg:rounded-3xl">
            <div className="relative aspect-[16/10] bg-muted md:aspect-[16/9]">
              <Image
                src={refuge.image}
                alt={refuge.name}
                fill
                priority
                sizes="(min-width: 1024px) 760px, 100vw"
                className="object-cover"
              />
            </div>
            <div className="p-4 lg:p-8">
              <div className="mb-3 flex flex-wrap gap-2 lg:mb-4">
                <span className="rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground md:text-sm">
                  {refuge.altitude}m altitudine
                </span>
                <span className="rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground md:text-sm">
                  {availability.availableGuests} {availability.availableGuests === 1 ? 'loc rămas' : 'locuri rămase'}
                </span>
              </div>

              <h2 className="text-xl font-bold text-foreground md:text-2xl">{refuge.name}</h2>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground md:mt-3 md:gap-4 md:text-sm">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {refuge.mountainRange}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {guests} {guests === 1 ? 'persoană' : 'persoane'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {date}
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-muted-foreground md:mt-5 md:text-base md:leading-7">{refuge.description}</p>

              <div className="mt-4 grid grid-cols-3 gap-2 md:mt-6 md:gap-3">
                <div className="rounded-2xl border border-border bg-background p-3 md:p-4">
                  <Calendar className="mb-2 h-5 w-5 text-accent" />
                  <p className="text-xs text-muted-foreground">Durată</p>
                  <p className="font-semibold text-foreground">1 zi</p>
                </div>
                <div className="rounded-2xl border border-border bg-background p-3 md:p-4">
                  <ShieldCheck className="mb-2 h-5 w-5 text-accent" />
                  <p className="text-xs text-muted-foreground">Status</p>
                  <p className="font-semibold text-foreground">În așteptare</p>
                </div>
                <div className="rounded-2xl border border-border bg-background p-3 md:p-4">
                  <WalletCards className="mb-2 h-5 w-5 text-accent" />
                  <p className="text-xs text-muted-foreground">Plată</p>
                  <p className="font-semibold text-foreground">Card</p>
                </div>
              </div>
            </div>
          </section>

          <aside className="min-w-0 space-y-4 lg:sticky lg:top-28 lg:self-start">
            <section className="rounded-2xl border border-border bg-card p-5 shadow-lg lg:rounded-3xl lg:p-6">
              <h2 className="text-xl font-bold text-foreground">Sumar rezervare</h2>
              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Refugiu</span>
                  <span className="max-w-52 text-right font-medium text-foreground">{refuge.name}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Data check-in</span>
                  <span className="font-medium text-foreground">{date}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Număr persoane</span>
                  <span className="font-medium text-foreground">{guests}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Durată</span>
                  <span className="font-medium text-foreground">1 zi</span>
                </div>
              </div>

              <div className="mt-5 space-y-2 border-t border-border pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {refuge.pricePerNight} RON x 1 zi x {guests} {guests === 1 ? 'pers.' : 'pers.'}
                  </span>
                  <span className="text-foreground">{totalPrice} RON</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Taxa servicii</span>
                  <span className="text-foreground">0 RON</span>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-lg font-semibold">
                  <span className="text-foreground">Total</span>
                  <span className="text-foreground">{totalPrice} RON</span>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-border bg-card p-5 shadow-sm lg:rounded-3xl lg:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Cont conectat</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{displayName}</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                </div>
              </div>
            </section>

            <CheckoutConfirmButton
              refugeId={refuge.id}
              arrivalDate={date}
              guests={guests}
              loginNext={loginNext}
              totalPrice={totalPrice}
            />

            <p className="px-2 text-center text-xs leading-5 text-muted-foreground">
              Plata este procesată fictiv cu cardul, iar confirmarea rămâne în așteptare.
            </p>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  )
}
