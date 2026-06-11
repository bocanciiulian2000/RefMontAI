'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Loader2, UploadCloud } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { AmenitiesTagSelector } from '@/components/host/amenities-tag-selector'
import { Textarea } from '@/components/ui/textarea'
import {
  isValidPhoneNumber,
  normalizePhoneNumberInput,
  PHONE_ERROR_MESSAGE,
  PHONE_INPUT_HINT,
  PHONE_INPUT_PATTERN,
  sanitizePhoneNumberInput,
} from '@/lib/phone'

interface HostApplicationRevisionFormProps {
  application: {
    id: string
    place_name: string
    mountain_range: string
    capacity: number
    description: string | null
    price_per_night: number | null
    amenities: string
    phone: string
  }
  mountainRanges: string[]
  amenityOptions: string[]
}

function splitAmenities(value: string) {
  return value
    .split(/[\n,]+/)
    .map((amenity) => amenity.trim())
    .filter(Boolean)
}

export function HostApplicationRevisionForm({
  application,
  mountainRanges,
  amenityOptions,
}: HostApplicationRevisionFormProps) {
  const router = useRouter()
  const [placeName, setPlaceName] = useState(application.place_name)
  const [mountainRange, setMountainRange] = useState(application.mountain_range)
  const [capacity, setCapacity] = useState(String(application.capacity))
  const [pricePerNight, setPricePerNight] = useState(String(application.price_per_night || ''))
  const [description, setDescription] = useState(application.description || '')
  const [selectedAmenities, setSelectedAmenities] = useState(() => splitAmenities(application.amenities))
  const [phone, setPhone] = useState(application.phone)
  const [selectedPhotoCount, setSelectedPhotoCount] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)
    formData.set('mountainRange', mountainRange)
    const normalizedPlaceName = placeName.trim()
    const normalizedDescription = description.trim()
    const normalizedCapacity = Number(capacity)
    const normalizedPricePerNight = Number(pricePerNight)
    const normalizedPhone = normalizePhoneNumberInput(phone)

    if (normalizedPlaceName.length < 2) {
      setError('Numele locului este obligatoriu.')
      setIsSubmitting(false)
      return
    }

    if (!mountainRange) {
      setError('Alege masivul montan.')
      setIsSubmitting(false)
      return
    }

    if (!Number.isInteger(normalizedCapacity) || normalizedCapacity < 1 || normalizedCapacity > 500) {
      setError('Capacitatea trebuie să fie între 1 și 500 de persoane.')
      setIsSubmitting(false)
      return
    }

    if (!Number.isInteger(normalizedPricePerNight) || normalizedPricePerNight < 1 || normalizedPricePerNight > 5000) {
      setError('Prețul pe noapte trebuie să fie între 1 și 5000 RON.')
      setIsSubmitting(false)
      return
    }

    if (normalizedDescription.length < 10) {
      setError('Descrierea locului trebuie să aibă cel puțin 10 caractere.')
      setIsSubmitting(false)
      return
    }

    if (selectedAmenities.length === 0) {
      setError('Selectează sau adaugă cel puțin o facilitate.')
      setIsSubmitting(false)
      return
    }

    if (!isValidPhoneNumber(normalizedPhone)) {
      setError(PHONE_ERROR_MESSAGE)
      setIsSubmitting(false)
      return
    }

    formData.set('placeName', normalizedPlaceName)
    formData.set('capacity', String(normalizedCapacity))
    formData.set('pricePerNight', String(normalizedPricePerNight))
    formData.set('description', normalizedDescription)
    formData.set('amenities', selectedAmenities.join(', '))
    formData.set('phone', normalizedPhone)

    try {
      const response = await fetch(`/api/host-applications/${application.id}/revision`, {
        method: 'PATCH',
        credentials: 'include',
        body: formData,
      })
      const data = await response.json().catch(() => null)

      if (!response.ok) {
        setError(data?.error || 'Nu am putut retrimite cererea.')
        return
      }

      setSuccess('Cererea a fost retrimisă spre revizuire.')
      router.refresh()
    } catch {
      setError('Nu am putut retrimite cererea.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-4 rounded-2xl border border-border bg-card p-4">
      {error ? <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p> : null}
      {success ? <p className="rounded-xl bg-accent/10 p-3 text-sm text-foreground">{success}</p> : null}

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium text-foreground" htmlFor={`placeName-${application.id}`}>
            Numele locului
          </label>
          <Input
            id={`placeName-${application.id}`}
            name="placeName"
            value={placeName}
            onChange={(event) => setPlaceName(event.target.value)}
            className="h-11 rounded-xl bg-background"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Masiv montan</label>
          <Select value={mountainRange} onValueChange={setMountainRange}>
            <SelectTrigger className="h-11 w-full rounded-xl bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {mountainRanges.map((range) => (
                <SelectItem key={range} value={range}>
                  {range}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground" htmlFor={`capacity-${application.id}`}>
            Capacitate
          </label>
          <Input
            id={`capacity-${application.id}`}
            name="capacity"
            type="number"
            min="1"
            max="500"
            value={capacity}
            onChange={(event) => setCapacity(event.target.value)}
            className="h-11 rounded-xl bg-background"
            required
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium text-foreground" htmlFor={`pricePerNight-${application.id}`}>
            Preț pe noapte
          </label>
          <Input
            id={`pricePerNight-${application.id}`}
            name="pricePerNight"
            type="number"
            min="1"
            max="5000"
            value={pricePerNight}
            onChange={(event) => setPricePerNight(event.target.value)}
            className="h-11 rounded-xl bg-background"
            required
          />
          <p className="text-xs text-muted-foreground">Prețul este în RON pentru o persoană pe noapte.</p>
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium text-foreground" htmlFor={`amenities-${application.id}`}>
            Facilități
          </label>
          <AmenitiesTagSelector
            inputId={`amenities-${application.id}`}
            availableAmenities={amenityOptions}
            selectedAmenities={selectedAmenities}
            onChange={setSelectedAmenities}
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium text-foreground" htmlFor={`description-${application.id}`}>
            Descrierea locului
          </label>
          <Textarea
            id={`description-${application.id}`}
            name="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="min-h-24 rounded-xl bg-background"
            required
            minLength={10}
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium text-foreground" htmlFor={`phone-${application.id}`}>
            Telefon
          </label>
          <Input
            id={`phone-${application.id}`}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            pattern={PHONE_INPUT_PATTERN}
            title={PHONE_ERROR_MESSAGE}
            maxLength={24}
            value={phone}
            onChange={(event) => setPhone(sanitizePhoneNumberInput(event.target.value))}
            placeholder={PHONE_INPUT_HINT}
            className="h-11 rounded-xl bg-background"
            required
          />
          <p className="text-xs text-muted-foreground">
            Folosește un format valid, de exemplu +40 700 000 000 sau 0700 000 000.
          </p>
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium text-foreground" htmlFor={`photos-${application.id}`}>
            Înlocuiește pozele, dacă este nevoie
          </label>
          <Input
            id={`photos-${application.id}`}
            name="photos"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(event) => setSelectedPhotoCount(event.target.files?.length || 0)}
            className="sr-only"
          />
          <label
            htmlFor={`photos-${application.id}`}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-input bg-background px-4 py-4 text-sm font-medium text-foreground transition-colors hover:border-primary hover:bg-secondary/60"
          >
            <UploadCloud className="h-5 w-5 text-primary" />
            {selectedPhotoCount > 0
              ? `${selectedPhotoCount} ${selectedPhotoCount === 1 ? 'poză selectată' : 'poze selectate'}`
              : 'Alege poze noi'}
          </label>
        </div>
      </div>

      <Button type="submit" disabled={isSubmitting} className="h-11 rounded-xl">
        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Retrimite spre revizuire
      </Button>
    </form>
  )
}
