'use client'

import { useEffect, useState } from 'react'
import type { ElementType } from 'react'
import { notFound, useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { 
  MapPin, Star, Users, ArrowLeft, Calendar, Check, CloudSun,
  Mountain, Droplets, Zap, Flame, Utensils, ChevronRight,
  Phone, Mail, Clock, AlertTriangle
} from 'lucide-react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { DatePickerField } from '@/components/date-picker-field'
import {
  getRefugeById as getStaticRefugeById,
  refuges as staticRefuges,
  type Refuge,
} from '@/lib/refuges-data'
import { RefugeCard } from '@/components/refuge-card'

const amenityIcons: Record<string, ElementType> = {
  'Adapost': Mountain,
  'Apa potabila': Droplets,
  'Apa in apropiere': Droplets,
  'Electricitate': Zap,
  'Incalzire': Flame,
  'Loc pentru foc': Flame,
  'Restaurant': Utensils,
}

interface RefugeWeather {
  temperatureMin?: number
  temperatureMax?: number
  weather?: string
  fallback?: boolean
  unavailable?: boolean
  unavailableReason?: string
  error?: string
}

export default function RefugeDetailPage() {
  const params = useParams()
  const router = useRouter()
  const refugeId = params.id as string
  const staticRefuge = getStaticRefugeById(refugeId)
  const [refuge, setRefuge] = useState<Refuge | null>(staticRefuge ?? null)
  const [isRefugeLoading, setIsRefugeLoading] = useState(!staticRefuge)
  const initialCapacity = refuge?.capacity ?? 0

  const [selectedDate, setSelectedDate] = useState('')
  const [guests, setGuests] = useState(1)
  const [availableGuests, setAvailableGuests] = useState(initialCapacity)
  const [isAvailabilityLoading, setIsAvailabilityLoading] = useState(false)
  const [availabilityError, setAvailabilityError] = useState('')
  const [soldOutDates, setSoldOutDates] = useState<string[]>([])
  const [weather, setWeather] = useState<RefugeWeather | null>(null)
  const [isWeatherLoading, setIsWeatherLoading] = useState(false)
  const [weatherError, setWeatherError] = useState('')

  useEffect(() => {
    let active = true

    fetch(`/api/refuges/${encodeURIComponent(refugeId)}`, { cache: 'no-store' })
      .then(async (response) => {
        const data = await response.json().catch(() => null)

        if (!active) return

        if (!response.ok || !data?.refuge) {
          setRefuge(null)
          return
        }

        setRefuge(data.refuge)
        setAvailableGuests(Number(data.refuge.capacity || 0))
        setGuests((currentGuests) => Math.max(1, Math.min(currentGuests, Number(data.refuge.capacity || 1))))
      })
      .catch(() => {
        if (active) setRefuge(staticRefuge ?? null)
      })
      .finally(() => {
        if (active) setIsRefugeLoading(false)
      })

    return () => {
      active = false
    }
  }, [refugeId])

  useEffect(() => {
    if (!refuge) return

    let active = true
    const query = new URLSearchParams({ refugeId: refuge.id })

    fetch(`/api/refuges/availability?${query.toString()}`, {
      cache: 'no-store',
    })
      .then(async (response) => {
        const data = await response.json().catch(() => null)

        if (!active) return

        if (response.ok) {
          setSoldOutDates(Array.isArray(data.soldOutDates) ? data.soldOutDates : [])
        }
      })
      .catch(() => {
        if (active) setSoldOutDates([])
      })

    return () => {
      active = false
    }
  }, [refuge])

  useEffect(() => {
    if (!refuge) return

    if (selectedDate && soldOutDates.includes(selectedDate)) {
      setSelectedDate('')
      setGuests(1)
      setAvailableGuests(refuge.capacity)
    }
  }, [refuge, selectedDate, soldOutDates])

  useEffect(() => {
    if (!refuge) return

    if (selectedDate.length !== 10) {
      setAvailableGuests(refuge.capacity)
      setAvailabilityError('')
      setIsAvailabilityLoading(false)
      setGuests((currentGuests) => {
        if (currentGuests < 1) return 1
        return Math.min(currentGuests, refuge.capacity)
      })
      return
    }

    let active = true
    const query = new URLSearchParams({
      refugeId: refuge.id,
      date: selectedDate,
    })

    setIsAvailabilityLoading(true)
    setAvailabilityError('')

    fetch(`/api/refuges/availability?${query.toString()}`, {
      cache: 'no-store',
    })
      .then(async (response) => {
        const data = await response.json().catch(() => null)

        if (!active) return

        if (!response.ok) {
          setAvailabilityError(data?.error || 'Nu am putut verifica locurile disponibile.')
          setAvailableGuests(0)
          setGuests(0)
          return
        }

        const nextAvailableGuests = Number(data.availableGuests || 0)

        setAvailableGuests(nextAvailableGuests)
        setGuests((currentGuests) => {
          if (nextAvailableGuests < 1) return 0
          if (currentGuests < 1) return 1
          return Math.min(currentGuests, nextAvailableGuests)
        })
      })
      .catch(() => {
        if (!active) return
        setAvailabilityError('Nu am putut verifica locurile disponibile.')
        setAvailableGuests(0)
        setGuests(0)
      })
      .finally(() => {
        if (active) setIsAvailabilityLoading(false)
      })

    return () => {
      active = false
    }
  }, [refuge, selectedDate])

  useEffect(() => {
    if (!refuge) return

    if (selectedDate.length !== 10) {
      setWeather(null)
      setWeatherError('')
      setIsWeatherLoading(false)
      return
    }

    let active = true
    const query = new URLSearchParams({
      refugeId: refuge.id,
      date: selectedDate,
    })

    setIsWeatherLoading(true)
    setWeather(null)
    setWeatherError('')

    fetch(`/api/refuges/weather?${query.toString()}`, {
      cache: 'no-store',
    })
      .then(async (response) => {
        const data = await response.json().catch(() => null)

        if (!active) return

        if (!response.ok) {
          setWeatherError(data?.error || 'Nu am putut încărca temperatura pentru data aleasă.')
          return
        }

        setWeather(data)
      })
      .catch(() => {
        if (active) setWeatherError('Nu am putut încărca temperatura pentru data aleasă.')
      })
      .finally(() => {
        if (active) setIsWeatherLoading(false)
      })

    return () => {
      active = false
    }
  }, [refuge, selectedDate])

  if (isRefugeLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header />
        <main className="mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-12 lg:px-8">
          <div className="w-full rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
            <Mountain className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
            <p className="font-medium text-foreground">Se încarcă refugiul...</p>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (!refuge) {
    notFound()
  }

  const nights = 1
  const totalPrice = refuge.pricePerNight * nights * Math.max(guests, 0)
  const displayedAvailableGuests = selectedDate.length === 10 ? availableGuests : refuge.capacity
  const canContinueToCheckout =
    selectedDate.length === 10 &&
    !isAvailabilityLoading &&
    !availabilityError &&
    availableGuests > 0 &&
    guests > 0

  const similarRefuges = staticRefuges
    .filter(r => r.mountainRange === refuge.mountainRange && r.id !== refuge.id)
    .slice(0, 3)
  const galleryImages = refuge.images?.length ? refuge.images : [refuge.image]

  const difficultyColors = {
    usor: 'bg-accent/20 text-accent',
    mediu: 'bg-amber-100 text-amber-700',
    dificil: 'bg-red-100 text-red-700',
  }

  const difficultyLabels = {
    usor: 'Acces ușor',
    mediu: 'Acces mediu',
    dificil: 'Acces dificil',
  }

  const handleBooking = () => {
    if (!canContinueToCheckout) return

    const checkoutParams = new URLSearchParams({
      refugeId: refuge.id,
      date: selectedDate,
      guests: String(guests),
    })

    router.push(`/checkout?${checkoutParams.toString()}`)
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      {/* Breadcrumb */}
      <div className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-3 lg:px-8 lg:py-4">
          <nav className="flex items-center gap-2 text-xs md:text-sm">
            <Link href="/" className="text-muted-foreground hover:text-foreground">
              Acasă
            </Link>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
            <Link href="/refugii" className="text-muted-foreground hover:text-foreground">
              Refugii
            </Link>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
            <span className="text-foreground">{refuge.name}</span>
          </nav>
        </div>
      </div>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 lg:px-8 lg:py-8">
        {/* Back Button */}
        <Link
          href="/refugii"
          className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground lg:mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Înapoi la lista refugii
        </Link>

        <div className="space-y-6">
          {/* Main Content */}
          <div className="min-w-0">
            <div className="relative mb-5 aspect-[16/10] overflow-hidden rounded-2xl bg-muted md:aspect-[16/9] lg:mb-8">
              <Image
                src={galleryImages[0]}
                alt={refuge.name}
                fill
                priority
                sizes="(min-width: 1024px) 66vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/20 via-transparent to-transparent" />
            </div>

            {galleryImages.length > 1 ? (
              <div className="mb-5 grid grid-cols-3 gap-2 md:grid-cols-5 lg:mb-8">
                {galleryImages.slice(1, 6).map((image, index) => (
                  <div key={image} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
                    <Image
                      src={image}
                      alt={`${refuge.name} ${index + 2}`}
                      fill
                      sizes="(min-width: 1024px) 180px, 33vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : null}

            {/* Header Info */}
            <div className="mb-5 lg:mb-8">
              <div className="mb-3 flex flex-wrap items-center gap-2 lg:mb-4 lg:gap-3">
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium md:text-sm ${difficultyColors[refuge.difficulty]}`}>
                  {difficultyLabels[refuge.difficulty]}
                </span>
                <span className="rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground md:text-sm">
                  {refuge.altitude}m altitudine
                </span>
              </div>

              <h1 className="mb-2 text-2xl font-bold text-foreground lg:mb-3 lg:text-4xl">
                {refuge.name}
              </h1>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground md:gap-4">
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {refuge.mountainRange}
                </div>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-accent text-accent" />
                  <span className="font-medium text-foreground">{refuge.rating}</span>
                  <span>({refuge.reviewCount} recenzii)</span>
                </div>
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {refuge.capacity} locuri disponibile
                </div>
              </div>
            </div>

            {/* Booking */}
            <section className="mb-6 rounded-2xl border border-border bg-card p-5 shadow-lg lg:mb-8 lg:p-6">
              <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <span className="text-3xl font-bold text-foreground">{refuge.pricePerNight} RON</span>
                  <span className="text-muted-foreground"> / zi</span>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-accent text-accent" />
                  <span className="font-medium">{refuge.rating}</span>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                      <Calendar className="h-4 w-4 text-accent" />
                      Data check-in
                    </label>
                    <DatePickerField
                      value={selectedDate}
                      onChange={setSelectedDate}
                      placeholder="Alege data"
                      disabledDates={soldOutDates}
                    />
                  </div>

                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                      <Users className="h-4 w-4 text-accent" />
                      Număr de persoane
                    </label>
                    <select
                      value={guests}
                      onChange={(e) => setGuests(parseInt(e.target.value))}
                      disabled={isAvailabilityLoading || Boolean(availabilityError) || displayedAvailableGuests < 1}
                      className="w-full rounded-lg border border-input bg-background px-4 py-3 text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      {displayedAvailableGuests > 0 ? (
                        Array.from({ length: displayedAvailableGuests }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? 'persoană' : 'persoane'}
                          </option>
                        ))
                      ) : (
                        <option value={0}>Nu sunt locuri disponibile</option>
                      )}
                    </select>
                    {availabilityError ? (
                      <p className="mt-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                        {availabilityError}
                      </p>
                    ) : null}
                  </div>

                  <div className="rounded-xl border border-border bg-background p-4">
                    <p className="text-sm font-medium text-foreground">Durată rezervare</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Rezervările RefMontAI sunt disponibile doar pentru 1 zi.
                    </p>
                    <p className="mt-3 text-sm font-medium text-foreground">
                      {selectedDate.length === 10
                        ? isAvailabilityLoading
                          ? 'Verificăm locurile disponibile...'
                          : `${displayedAvailableGuests} ${
                              displayedAvailableGuests === 1 ? 'loc rămas' : 'locuri rămase'
                            } pentru data aleasă.`
                        : `${refuge.capacity} ${
                            refuge.capacity === 1 ? 'loc total' : 'locuri totale'
                          } în refugiu.`}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {selectedDate.length === 10 ? (
                    <div className="rounded-xl border border-border bg-background p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                          <CloudSun className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground">Temperatură pentru data aleasă</p>
                          {isWeatherLoading ? (
                            <p className="mt-1 text-sm text-muted-foreground">Se încarcă prognoza...</p>
                          ) : weather?.unavailable ? (
                            <p className="mt-1 text-sm leading-6 text-muted-foreground">
                              {weather.unavailableReason || 'Prognoza meteo nu este disponibilă pentru această dată.'}
                            </p>
                          ) : weather ? (
                            <>
                              <p className="mt-1 text-xl font-bold text-foreground">
                                {weather.temperatureMin}°C / {weather.temperatureMax}°C
                              </p>
                              <p className="text-sm text-muted-foreground">{weather.weather}</p>
                              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                                {weather.fallback
                                  ? 'Temperatură orientativă RefMontAI. Verifică și alte surse meteo înainte de plecare.'
                                  : 'Verifică și alte surse meteo înainte de plecare.'}
                              </p>
                            </>
                          ) : (
                            <p className="mt-1 text-sm leading-6 text-muted-foreground">
                              {weatherError || 'Prognoza meteo nu este disponibilă momentan.'}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <div className="space-y-2 border-t border-border pt-4 lg:border-t-0 lg:pt-0">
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
                    <div className="flex justify-between border-t border-border pt-2 text-lg font-semibold">
                      <span className="text-foreground">Total</span>
                      <span className="text-foreground">{totalPrice} RON</span>
                    </div>
                  </div>

                  <Button
                    onClick={handleBooking}
                    disabled={!canContinueToCheckout}
                    className="w-full bg-primary py-6 text-primary-foreground hover:bg-primary/90"
                  >
                    Continuă spre checkout
                  </Button>

                  <p className="text-center text-xs text-muted-foreground">
                    {selectedDate.length === 10 && availableGuests < 1 && !isAvailabilityLoading
                      ? 'Nu mai sunt locuri disponibile pentru data aleasă.'
                      : selectedDate
                      ? 'Vei continua către checkout și plata fictivă cu cardul.'
                      : 'Alege data de check-in ca să poți continua.'}
                  </p>
                </div>
              </div>
            </section>

            {/* Description */}
            <section className="mb-5 lg:mb-8">
              <h2 className="mb-2 text-lg font-semibold text-foreground lg:mb-4 lg:text-xl">Despre refugiu</h2>
              <p className="text-sm leading-6 text-muted-foreground md:text-base md:leading-relaxed">
                {refuge.description}
              </p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground md:mt-4 md:text-base md:leading-relaxed">
                Acest refugiu este un punct excelent de popas pentru drumeții care explorează 
                {refuge.mountainRange}. Situat la o altitudine de {refuge.altitude} de metri, 
                oferă un adăpost sigur și facilități esențiale pentru montaniarzi.
              </p>
            </section>

            {/* Amenities */}
            <section className="mb-5 lg:mb-8">
              <h2 className="mb-3 text-lg font-semibold text-foreground lg:mb-4 lg:text-xl">Facilități</h2>
              <div className="grid grid-cols-2 gap-2 md:gap-4">
                {refuge.amenities.map((amenity) => {
                  const Icon = amenityIcons[amenity] || Check
                  return (
                    <div
                      key={amenity}
                      className="flex items-center gap-2 rounded-lg bg-secondary/50 p-3 md:gap-3 md:p-4"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/20 md:h-10 md:w-10">
                        <Icon className="h-4 w-4 text-accent md:h-5 md:w-5" />
                      </div>
                      <span className="text-sm font-medium text-foreground md:text-base">{amenity}</span>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* Important Info */}
            <section className="mb-5 lg:mb-8">
              <h2 className="mb-3 text-lg font-semibold text-foreground lg:mb-4 lg:text-xl">Informații importante</h2>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 md:p-6">
                <div className="flex gap-3 md:gap-4">
                  <AlertTriangle className="h-6 w-6 shrink-0 text-amber-600" />
                  <div>
                    <h3 className="mb-2 font-semibold text-amber-800">Înainte de plecare</h3>
                    <ul className="space-y-2 text-sm text-amber-700">
                      <li>- Verifică prognoza meteo și condițiile traseului</li>
                      <li>- Informează pe cineva despre planul tău de traseu</li>
                      <li>- Ia echipament adecvat condițiilor</li>
                      <li>- Respectă regulile parcului național</li>
                      <li>- În caz de urgență, sună la 112 sau Salvamont</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            {/* Contact */}
            <section className="mb-5 lg:mb-8">
              <h2 className="mb-3 text-lg font-semibold text-foreground lg:mb-4 lg:text-xl">Contact și informații</h2>
              <div className="grid grid-cols-3 gap-2 md:gap-4">
                <div className="rounded-lg border border-border bg-card p-3 md:p-4">
                  <Phone className="mb-2 h-5 w-5 text-accent" />
                  <p className="text-sm text-muted-foreground">Telefon Salvamont</p>
                  <p className="font-medium text-foreground">0SALVAMONT</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-3 md:p-4">
                  <Mail className="mb-2 h-5 w-5 text-accent" />
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium text-foreground">info@refugii.ro</p>
                </div>
                <div className="rounded-lg border border-border bg-card p-3 md:p-4">
                  <Clock className="mb-2 h-5 w-5 text-accent" />
                  <p className="text-sm text-muted-foreground">Check-in/out</p>
                  <p className="font-medium text-foreground">14:00 / 10:00</p>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Similar Refuges */}
        {similarRefuges.length > 0 && (
          <section className="mt-8 lg:mt-16">
            <h2 className="mb-5 text-xl font-bold text-foreground lg:mb-8 lg:text-2xl">
              Alte refugii din {refuge.mountainRange}
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {similarRefuges.map((r) => (
                <RefugeCard key={r.id} refuge={r} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  )
}
