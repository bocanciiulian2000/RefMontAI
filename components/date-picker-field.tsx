'use client'

import { CalendarIcon } from 'lucide-react'
import { useState } from 'react'
import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { formatRoDate, parseRoDate, startOfToday } from '@/lib/date'

interface DatePickerFieldProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  disabledDates?: string[]
}

export function DatePickerField({
  value,
  onChange,
  placeholder = 'Alege data',
  className,
  disabledDates = [],
}: DatePickerFieldProps) {
  const [open, setOpen] = useState(false)
  const selectedDate = value ? parseRoDate(value) ?? undefined : undefined
  const today = startOfToday()
  const blockedDates = disabledDates
    .map((date) => parseRoDate(date))
    .filter((date): date is Date => Boolean(date))

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className={cn(
            'h-10 w-full justify-start gap-2 rounded-xl border-input bg-background px-3 text-left text-xs font-normal shadow-xs hover:bg-background md:h-12 md:text-sm',
            !value && 'text-muted-foreground',
            className
          )}
        >
          <CalendarIcon className="h-4 w-4 text-accent" />
          {value || placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto rounded-xl p-0">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={(date) => {
            if (!date) return
            onChange(formatRoDate(date))
            setOpen(false)
          }}
          disabled={[{ before: today }, ...blockedDates]}
          captionLayout="dropdown"
          buttonVariant="ghost"
        />
      </PopoverContent>
    </Popover>
  )
}
