'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  MapPin,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { RefugeCard } from '@/components/refuge-card'
import { Button } from '@/components/ui/button'
import { DatePickerField } from '@/components/date-picker-field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  mountainRanges,
  normalizeText,
  refuges as staticRefuges,
  resolveMountainRange,
  type Refuge,
} from '@/lib/refuges-data'

const ITEMS_PER_PAGE = 9
const MAX_REFUGE_PRICE = Math.max(...staticRefuges.map((refuge) => refuge.pricePerNight))

interface FilterValues {
  mountain: string
  date: string
  capacity: string
  access: string
  maxPrice: number
  sortBy: string
}

export default function RefugiiPage() {
  return (
    <Suspense fallback={null}>
      <RefugiiContent />
    </Suspense>
  )
}

function RefugiiContent() {
  const searchParams = useSearchParams()
  const mountainParam = searchParams.get('mountain') || ''
  const dateParam = searchParams.get('date') || ''
  const guestsParam = searchParams.get('guests') || ''

  const [allRefuges, setAllRefuges] = useState<Refuge[]>(staticRefuges)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMountain, setSelectedMountain] = useState(resolveMountainRange(mountainParam) || 'all')
  const [selectedDate, setSelectedDate] = useState(dateParam)
  const [minCapacity, setMinCapacity] = useState(guestsParam && Number(guestsParam) > 1 ? guestsParam : 'all')
  const [selectedAccess, setSelectedAccess] = useState('all')
  const [maxPrice, setMaxPrice] = useState(MAX_REFUGE_PRICE)
  const [sortBy, setSortBy] = useState('recommended')
  const [draftFilters, setDraftFilters] = useState<FilterValues>({
    mountain: resolveMountainRange(mountainParam) || 'all',
    date: dateParam,
    capacity: guestsParam && Number(guestsParam) > 1 ? guestsParam : 'all',
    access: 'all',
    maxPrice: MAX_REFUGE_PRICE,
    sortBy: 'recommended',
  })
  const [showFilters, setShowFilters] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const maxRefugePrice = useMemo(
    () => Math.max(...allRefuges.map((refuge) => refuge.pricePerNight), MAX_REFUGE_PRICE),
    [allRefuges],
  )

  useEffect(() => {
    let active = true

    fetch('/api/refuges', { cache: 'no-store' })
      .then(async (response) => {
        const data = await response.json().catch(() => null)
        if (active && response.ok && Array.isArray(data?.refuges)) {
          setAllRefuges(data.refuges)
        }
      })
      .catch(() => {
        if (active) setAllRefuges(staticRefuges)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    setMaxPrice((current) => (current === MAX_REFUGE_PRICE ? maxRefugePrice : Math.min(current, maxRefugePrice)))
    setDraftFilters((current) => ({
      ...current,
      maxPrice: current.maxPrice === MAX_REFUGE_PRICE ? maxRefugePrice : Math.min(current.maxPrice, maxRefugePrice),
    }))
  }, [maxRefugePrice])

  useEffect(() => {
    setSelectedMountain(resolveMountainRange(mountainParam) || 'all')
    setSelectedDate(dateParam)
    setMinCapacity(guestsParam && Number(guestsParam) > 1 ? guestsParam : 'all')
    setDraftFilters({
      mountain: resolveMountainRange(mountainParam) || 'all',
      date: dateParam,
      capacity: guestsParam && Number(guestsParam) > 1 ? guestsParam : 'all',
      access: selectedAccess,
      maxPrice,
      sortBy,
    })
    setCurrentPage(1)
  }, [mountainParam, dateParam, guestsParam])

  const filterRefuges = (filters: FilterValues) => {
    const normalizedQuery = normalizeText(searchQuery)

    const result = allRefuges.filter((refuge) => {
      if (normalizedQuery) {
        const matchesSearch =
          normalizeText(refuge.name).includes(normalizedQuery) ||
          normalizeText(refuge.mountainRange).includes(normalizedQuery) ||
          normalizeText(refuge.description).includes(normalizedQuery) ||
          normalizeText(refuge.amenities.join(' ')).includes(normalizedQuery)

        if (!matchesSearch) return false
      }

      if (filters.mountain !== 'all' && refuge.mountainRange !== filters.mountain) {
        return false
      }

      if (filters.access !== 'all' && refuge.difficulty !== filters.access) {
        return false
      }

      if (filters.capacity !== 'all' && refuge.capacity < Number(filters.capacity)) {
        return false
      }

      if (refuge.pricePerNight > filters.maxPrice) {
        return false
      }

      return true
    })

    return result.sort((a, b) => {
      if (filters.sortBy === 'price-asc') return a.pricePerNight - b.pricePerNight
      if (filters.sortBy === 'price-desc') return b.pricePerNight - a.pricePerNight
      if (filters.sortBy === 'capacity-desc') return b.capacity - a.capacity
      if (filters.sortBy === 'altitude-desc') return b.altitude - a.altitude

      return b.rating - a.rating || b.reviewCount - a.reviewCount
    })
  }

  const activeFilters: FilterValues = {
    mountain: selectedMountain,
    date: selectedDate,
    capacity: minCapacity,
    access: selectedAccess,
    maxPrice,
    sortBy,
  }

  const filteredRefuges = useMemo(() => filterRefuges(activeFilters), [allRefuges, searchQuery, selectedMountain, selectedDate, selectedAccess, minCapacity, maxPrice, sortBy])
  const draftFilteredCount = useMemo(() => filterRefuges(draftFilters).length, [allRefuges, searchQuery, draftFilters])

  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, selectedMountain, selectedDate, selectedAccess, minCapacity, maxPrice, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredRefuges.length / ITEMS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedRefuges = filteredRefuges.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  )

  const activeFilterCount =
    (searchQuery ? 1 : 0) +
    (selectedMountain !== 'all' ? 1 : 0) +
    (selectedDate ? 1 : 0) +
    (minCapacity !== 'all' ? 1 : 0) +
    (selectedAccess !== 'all' ? 1 : 0) +
    (maxPrice < maxRefugePrice ? 1 : 0) +
    (sortBy !== 'recommended' ? 1 : 0)

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedMountain('all')
    setSelectedDate('')
    setMinCapacity('all')
    setSelectedAccess('all')
    setMaxPrice(maxRefugePrice)
    setSortBy('recommended')
    setDraftFilters({
      mountain: 'all',
      date: '',
      capacity: 'all',
      access: 'all',
      maxPrice: maxRefugePrice,
      sortBy: 'recommended',
    })
    setCurrentPage(1)
  }

  const openFilters = () => {
    setDraftFilters(activeFilters)
    setShowFilters(true)
  }

  const resetDraftFilters = () => {
    setDraftFilters({
      mountain: 'all',
      date: '',
      capacity: 'all',
      access: 'all',
      maxPrice: maxRefugePrice,
      sortBy: 'recommended',
    })
  }

  const applyFilters = () => {
    setSelectedMountain(draftFilters.mountain)
    setSelectedDate(draftFilters.date)
    setMinCapacity(draftFilters.capacity)
    setSelectedAccess(draftFilters.access)
    setMaxPrice(draftFilters.maxPrice)
    setSortBy(draftFilters.sortBy)
    setCurrentPage(1)
    setShowFilters(false)
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-5 lg:px-8 lg:py-14">
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-muted-foreground">Refugii montane în România</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground lg:mt-3 lg:text-5xl">
              Unde dorești să mergi?
            </h1>
            <p className="mt-2 text-sm text-muted-foreground lg:mt-4 lg:text-lg">
              Caută refugii după masiv, capacitate, facilități și buget. Rezervările sunt pentru o singură zi de check-in.
            </p>
          </div>

          <div className="mt-5 rounded-2xl border border-border bg-card p-3 shadow-xl shadow-foreground/5 lg:mt-8 lg:rounded-3xl lg:p-4">
            <div className="grid grid-cols-[1fr_auto] gap-3">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Caută după refugiu, masiv sau facilități"
                  className="h-10 w-full rounded-2xl border border-input bg-background pl-10 pr-3 text-xs text-foreground shadow-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary md:h-12 md:pl-11 md:pr-4 md:text-sm"
                />
              </div>
              <Button
                type="button"
                onClick={openFilters}
                className="h-10 rounded-2xl px-3 text-xs md:h-12 md:px-5 md:text-sm"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filtre
                {activeFilterCount > 0 ? (
                  <span className="ml-1 rounded-full bg-primary-foreground px-2 py-0.5 text-xs font-semibold text-primary">
                    {activeFilterCount}
                  </span>
                ) : null}
              </Button>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 lg:mt-6">
            <p className="text-sm text-muted-foreground">
              {filteredRefuges.length} {filteredRefuges.length === 1 ? 'refugiu găsit' : 'refugii găsite'}
              {selectedMountain !== 'all' ? ` în ${selectedMountain}` : ''}
            </p>
            {activeFilterCount > 0 ? (
              <button
                type="button"
                onClick={clearFilters}
                className="text-left text-sm font-medium text-primary hover:text-primary/80 md:text-right"
              >
                Resetează toate filtrele
              </button>
            ) : null}
          </div>

          {activeFilterCount > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {selectedMountain !== 'all' ? (
                <FilterPill label={selectedMountain} onRemove={() => setSelectedMountain('all')} />
              ) : null}
              {selectedDate ? (
                <FilterPill label={`Check-in ${selectedDate}`} onRemove={() => setSelectedDate('')} />
              ) : null}
              {minCapacity !== 'all' ? (
                <FilterPill label={`Minimum ${minCapacity} persoane`} onRemove={() => setMinCapacity('all')} />
              ) : null}
              {selectedAccess !== 'all' ? (
                <FilterPill
                  label={selectedAccess === 'usor' ? 'Acces ușor' : selectedAccess === 'mediu' ? 'Acces mediu' : 'Acces dificil'}
                  onRemove={() => setSelectedAccess('all')}
                />
              ) : null}
              {maxPrice < maxRefugePrice ? (
                <FilterPill label={`Până la ${maxPrice} RON`} onRemove={() => setMaxPrice(maxRefugePrice)} />
              ) : null}
            </div>
          ) : null}

          {paginatedRefuges.length > 0 ? (
            <>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-3 lg:mt-8 lg:gap-6">
                {paginatedRefuges.map((refuge) => (
                  <RefugeCard key={refuge.id} refuge={refuge} />
                ))}
              </div>

              {totalPages > 1 ? (
                <PaginationControls
                  currentPage={safePage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              ) : null}
            </>
          ) : (
            <div className="mt-8 rounded-3xl border border-border bg-card p-12 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">
                Niciun refugiu găsit
              </h3>
              <p className="mb-4 text-muted-foreground">
                Încearcă să ajustezi filtrele pentru a găsi refugii disponibile.
              </p>
              <Button onClick={clearFilters} variant="outline" className="rounded-xl">
                Resetează filtrele
              </Button>
            </div>
          )}
        </section>
      </main>

      {showFilters ? (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Închide filtrele"
            className="absolute inset-0 bg-foreground/45"
            onClick={() => setShowFilters(false)}
          />
          <aside className="absolute right-0 top-0 h-full w-full max-w-xl overflow-y-auto bg-card p-4 shadow-2xl md:p-6">
            <div className="mb-4 flex items-start justify-between gap-4 md:mb-6">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Rafinare rezultate</p>
                <h2 className="mt-1 text-xl font-bold text-foreground md:text-2xl">Filtre refugii</h2>
              </div>
              <Button type="button" variant="ghost" size="icon" onClick={() => setShowFilters(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="space-y-4 md:space-y-6">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <MapPin className="h-4 w-4 text-accent" />
                  Masiv montan
                </label>
                <Select
                  value={draftFilters.mountain}
                  onValueChange={(mountain) => setDraftFilters((current) => ({ ...current, mountain }))}
                >
                  <SelectTrigger className="h-12 w-full rounded-xl bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toate masivele</SelectItem>
                    {mountainRanges.map((range) => (
                      <SelectItem key={range} value={range}>
                        {range}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Data check-in</label>
                <DatePickerField
                  value={draftFilters.date}
                  onChange={(date) => setDraftFilters((current) => ({ ...current, date }))}
                  placeholder="Alege data"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4">
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <Users className="h-4 w-4 text-accent" />
                    Număr persoane
                  </label>
                  <Select
                    value={draftFilters.capacity}
                    onValueChange={(capacity) => setDraftFilters((current) => ({ ...current, capacity }))}
                  >
                    <SelectTrigger className="h-12 w-full rounded-xl bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Orice capacitate</SelectItem>
                      {[1, 2, 4, 6, 8, 10, 12, 15, 20].map((capacity) => (
                        <SelectItem key={capacity} value={String(capacity)}>
                          Minimum {capacity} {capacity === 1 ? 'persoană' : 'persoane'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Nivel acces</label>
                  <Select
                    value={draftFilters.access}
                    onValueChange={(access) => setDraftFilters((current) => ({ ...current, access }))}
                  >
                    <SelectTrigger className="h-12 w-full rounded-xl bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Orice nivel</SelectItem>
                      <SelectItem value="usor">Acces ușor</SelectItem>
                      <SelectItem value="mediu">Acces mediu</SelectItem>
                      <SelectItem value="dificil">Acces dificil</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <label className="text-sm font-medium text-foreground">Preț maxim</label>
                  <span className="text-sm font-semibold text-foreground">{draftFilters.maxPrice} RON / zi</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max={maxRefugePrice}
                  value={draftFilters.maxPrice}
                  onChange={(event) => setDraftFilters((current) => ({ ...current, maxPrice: Number(event.target.value) }))}
                  className="w-full accent-primary"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Sortare</label>
                <Select
                  value={draftFilters.sortBy}
                  onValueChange={(sortBy) => setDraftFilters((current) => ({ ...current, sortBy }))}
                >
                  <SelectTrigger className="h-12 w-full rounded-xl bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recommended">Recomandate</SelectItem>
                    <SelectItem value="price-asc">Preț crescător</SelectItem>
                    <SelectItem value="price-desc">Preț descrescător</SelectItem>
                    <SelectItem value="capacity-desc">Cele mai multe locuri</SelectItem>
                    <SelectItem value="altitude-desc">Altitudine mare</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 md:mt-8">
              <Button type="button" variant="outline" onClick={resetDraftFilters} className="h-12 rounded-xl">
                Resetează
              </Button>
              <Button type="button" onClick={applyFilters} className="h-12 rounded-xl">
                Aplică filtrele ({draftFilteredCount})
              </Button>
            </div>
          </aside>
        </div>
      ) : null}

      <Footer />
    </div>
  )
}

function FilterPill({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm text-foreground shadow-sm">
      <Filter className="h-3.5 w-3.5 text-primary" />
      {label}
      <button type="button" onClick={onRemove} aria-label={`Elimină filtrul ${label}`}>
        <X className="h-3.5 w-3.5 text-muted-foreground" />
      </button>
    </span>
  )
}

function PaginationControls({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}) {
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1).filter((page) => {
    return page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1
  })

  return (
    <nav className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm md:mt-10 md:p-4">
      <p className="text-sm text-muted-foreground">
        Pagina {currentPage} din {totalPages}
      </p>
      <div className="flex min-w-0 items-center gap-1 md:gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={currentPage === 1}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          className="h-8 rounded-xl px-2 text-xs md:px-3 md:text-sm"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Înapoi</span>
        </Button>
        <div className="flex min-w-0 items-center gap-0.5 md:gap-1">
          {pages.map((page, index) => {
            const previous = pages[index - 1]
            const showGap = previous && page - previous > 1

            return (
              <span key={page} className="flex items-center gap-1">
                {showGap ? <span className="px-0.5 text-xs text-muted-foreground md:px-1 md:text-sm">...</span> : null}
                <Button
                  type="button"
                  variant={page === currentPage ? 'default' : 'ghost'}
                  size="icon"
                  onClick={() => onPageChange(page)}
                  className="h-8 w-8 rounded-xl text-xs md:h-9 md:w-9 md:text-sm"
                >
                  {page}
                </Button>
              </span>
            )
          })}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          className="h-8 rounded-xl px-2 text-xs md:px-3 md:text-sm"
        >
          <span className="hidden sm:inline">Înainte</span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </nav>
  )
}
