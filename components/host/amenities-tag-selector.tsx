'use client'

import { KeyboardEvent, useMemo, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface AmenitiesTagSelectorProps {
  availableAmenities: string[]
  selectedAmenities: string[]
  onChange: (amenities: string[]) => void
  inputId: string
}

function normalizeAmenityLabel(value: string) {
  return value
    .replace(/[\n,]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, 40)
}

function amenityKey(value: string) {
  return value.toLocaleLowerCase('ro')
}

export function AmenitiesTagSelector({
  availableAmenities,
  selectedAmenities,
  onChange,
  inputId,
}: AmenitiesTagSelectorProps) {
  const [customAmenity, setCustomAmenity] = useState('')
  const selectedKeys = useMemo(() => new Set(selectedAmenities.map(amenityKey)), [selectedAmenities])
  const allAmenities = useMemo(() => {
    const amenities = [...availableAmenities, ...selectedAmenities]
      .map(normalizeAmenityLabel)
      .filter(Boolean)

    return Array.from(new Map(amenities.map((amenity) => [amenityKey(amenity), amenity])).values())
  }, [availableAmenities, selectedAmenities])

  const setSelectedAmenity = (amenity: string, selected: boolean) => {
    const normalizedAmenity = normalizeAmenityLabel(amenity)
    if (!normalizedAmenity) return

    if (selected) {
      if (!selectedKeys.has(amenityKey(normalizedAmenity))) {
        onChange([...selectedAmenities, normalizedAmenity])
      }
      return
    }

    onChange(selectedAmenities.filter((selectedAmenity) => amenityKey(selectedAmenity) !== amenityKey(normalizedAmenity)))
  }

  const addCustomAmenity = () => {
    const normalizedAmenity = normalizeAmenityLabel(customAmenity)
    if (!normalizedAmenity) return

    setSelectedAmenity(normalizedAmenity, true)
    setCustomAmenity('')
  }

  const handleCustomKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return

    event.preventDefault()
    addCustomAmenity()
  }

  return (
    <div className="space-y-3">
      <input
        id={inputId}
        name="amenities"
        type="hidden"
        value={selectedAmenities.join(', ')}
      />

      {selectedAmenities.length > 0 ? (
        <div className="flex flex-wrap gap-2 rounded-2xl border border-border bg-background p-3">
          {selectedAmenities.map((amenity) => (
            <button
              key={amenity}
              type="button"
              onClick={() => setSelectedAmenity(amenity, false)}
              className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              aria-label={`Elimină facilitatea ${amenity}`}
            >
              {amenity}
              <X className="h-3 w-3" />
            </button>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-background p-4 text-sm text-muted-foreground">
          Selectează cel puțin o facilitate.
        </div>
      )}

      <div className="flex gap-2">
        <Input
          value={customAmenity}
          onChange={(event) => setCustomAmenity(event.target.value)}
          onKeyDown={handleCustomKeyDown}
          placeholder="Adaugă facilitate proprie"
          maxLength={40}
          className="h-11 rounded-xl bg-background"
        />
        <Button type="button" variant="outline" className="h-11 shrink-0 rounded-xl" onClick={addCustomAmenity}>
          <Plus className="h-4 w-4" />
          Adaugă
        </Button>
      </div>

      <div className="max-h-52 overflow-y-auto rounded-2xl border border-border bg-background p-3">
        <div className="flex flex-wrap gap-2">
          {allAmenities.map((amenity) => {
            const isSelected = selectedKeys.has(amenityKey(amenity))

            return (
              <button
                key={amenity}
                type="button"
                onClick={() => setSelectedAmenity(amenity, !isSelected)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                  isSelected
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-foreground hover:border-primary hover:bg-secondary',
                )}
                aria-pressed={isSelected}
              >
                {amenity}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
