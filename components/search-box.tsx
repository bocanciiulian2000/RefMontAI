'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Search, MapPin, Calendar, Users, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { mountainRanges } from '@/lib/refuges-data'
import { DatePickerField } from '@/components/date-picker-field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function SearchBox() {
  const router = useRouter()
  const [mountain, setMountain] = useState('all')
  const [date, setDate] = useState('')
  const [guests, setGuests] = useState('1')

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (mountain !== 'all') params.set('mountain', mountain)
    if (date) params.set('date', date)
    if (guests) params.set('guests', guests)
    router.push(`/refugii?${params.toString()}`)
  }

  return (
    <div className="w-full rounded-2xl border border-border/80 bg-card/95 p-3 shadow-xl shadow-foreground/5 md:p-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_160px_190px] lg:gap-4">
        {/* Location */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-xs font-medium text-foreground md:text-sm">
            <MapPin className="h-4 w-4 text-accent" />
            La ce munte ai vrea să mergi?
          </label>
          <Select
            value={mountain}
            onValueChange={setMountain}
          >
            <SelectTrigger className="h-10 w-full rounded-xl bg-background px-3 text-xs shadow-xs md:h-12 md:text-sm">
              <SelectValue placeholder="Toate zonele" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toate zonele</SelectItem>
              {mountainRanges.map((range) => (
                <SelectItem key={range} value={range}>
                  {range}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Date */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-xs font-medium text-foreground md:text-sm">
            <Calendar className="h-4 w-4 text-accent" />
            Data check-in
          </label>
          <DatePickerField
            value={date}
            onChange={setDate}
            placeholder="Alege data"
          />
        </div>

        {/* Guests */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-xs font-medium text-foreground md:text-sm">
            <Users className="h-4 w-4 text-accent" />
            Număr persoane
          </label>
          <Select
            value={guests}
            onValueChange={setGuests}
          >
            <SelectTrigger className="h-10 w-full rounded-xl bg-background px-3 text-xs shadow-xs md:h-12 md:text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n} {n === 1 ? 'persoană' : 'persoane'}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Search Button */}
        <div className="flex items-end">
          <Button
            onClick={handleSearch}
            className="h-10 w-full gap-1.5 rounded-xl bg-primary text-xs text-primary-foreground hover:bg-primary/90 md:h-12 md:gap-2 md:text-sm"
          >
            <Search className="h-4 w-4" />
            Caută refugii
          </Button>
        </div>

        {/* AI Search Button */}
        <div className="flex items-end">
          <Link href="/chat" className="w-full">
            <Button variant="outline" className="h-10 w-full gap-1.5 rounded-xl text-xs md:h-12 md:gap-2 md:text-sm">
              <Sparkles className="h-4 w-4" />
              Caută cu ajutorul AI
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
