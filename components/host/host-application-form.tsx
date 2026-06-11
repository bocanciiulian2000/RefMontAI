'use client'

import { useEffect, useRef, useState } from 'react'
import { Banknote, CheckCircle2, ImagePlus, Loader2, Mountain, Phone, UploadCloud, Users } from 'lucide-react'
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

interface HostApplicationFormProps {
  mountainRanges: string[]
  amenityOptions: string[]
}

export function HostApplicationForm({ mountainRanges, amenityOptions }: HostApplicationFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const [placeName, setPlaceName] = useState('')
  const [mountainRange, setMountainRange] = useState('')
  const [capacity, setCapacity] = useState('')
  const [pricePerNight, setPricePerNight] = useState('')
  const [description, setDescription] = useState('')
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([])
  const [phone, setPhone] = useState('')
  const [selectedPhotoNames, setSelectedPhotoNames] = useState<string[]>([])
  const [previewUrls, setPreviewUrls] = useState<string[]>([])
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [previewUrls])

  const handlePhotoChange = (files?: FileList | null) => {
    previewUrls.forEach((url) => URL.revokeObjectURL(url))
    const nextFiles = files ? Array.from(files) : []
    setSelectedPhotoNames(nextFiles.map((file) => file.name))
    setPreviewUrls(nextFiles.map((file) => URL.createObjectURL(file)))
  }

  const resetForm = () => {
    formRef.current?.reset()
    setPlaceName('')
    setMountainRange('')
    setCapacity('')
    setPricePerNight('')
    setDescription('')
    setSelectedAmenities([])
    setPhone('')
    setSelectedPhotoNames([])
    handlePhotoChange(null)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccessMessage('')
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)
    formData.set('mountainRange', mountainRange)
    const normalizedPlaceName = placeName.trim()
    const normalizedDescription = description.trim()
    const normalizedCapacity = Number(capacity)
    const normalizedPricePerNight = Number(pricePerNight)
    const normalizedPhone = normalizePhoneNumberInput(phone)
    const photos = formData.getAll('photos').filter((photo): photo is File => photo instanceof File && photo.size > 0)

    if (normalizedPlaceName.length < 2) {
      setError('Numele locului de refugiu este obligatoriu.')
      setIsSubmitting(false)
      return
    }

    if (!mountainRange) {
      setError('Alege locația locului de refugiu.')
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

    if (photos.length === 0) {
      setError('Adaugă cel puțin o poză cu locul de refugiu.')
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
      const response = await fetch('/api/host-applications', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      })
      const data = await response.json().catch(() => null)

      if (!response.ok) {
        setError(data?.error || 'Cererea nu a putut fi trimisă.')
        return
      }

      setSuccessMessage(data?.message || 'Cererea a fost trimisă.')
      resetForm()
    } catch {
      setError('Cererea nu a putut fi trimisă.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
      <p className="rounded-2xl border border-border bg-background p-3 text-sm text-muted-foreground">
        Toate câmpurile sunt obligatorii.
      </p>

      {successMessage ? (
        <div className="flex items-start gap-3 rounded-2xl border border-accent/30 bg-accent/10 p-4 text-sm text-foreground">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
          <p>{successMessage}</p>
        </div>
      ) : null}

      {error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium text-foreground" htmlFor="placeName">
            Numele locului de refugiu
          </label>
          <Input
            id="placeName"
            name="placeName"
            value={placeName}
            onChange={(event) => setPlaceName(event.target.value)}
            placeholder="Ex: Refugiul Valea Albă"
            required
            className="h-12 rounded-xl bg-background"
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium text-foreground" htmlFor="photo">
            Poze cu locul de refugiu
          </label>
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px]">
            <div className="grid grid-cols-3 gap-2">
              {previewUrls.length > 0 ? (
                previewUrls.slice(0, 6).map((url, index) => (
                  <div
                    key={url}
                    className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-border bg-background"
                  >
                    <img src={url} alt={`Previzualizare refugiu ${index + 1}`} className="h-full w-full object-cover" />
                  </div>
                ))
              ) : (
                <div className="col-span-3 flex aspect-[4/3] items-center justify-center rounded-2xl border border-dashed border-border bg-background">
                  <ImagePlus className="h-9 w-9 text-muted-foreground" />
                </div>
              )}
            </div>
            <div className="min-w-0 rounded-2xl border border-border bg-background p-4">
              <Input
                id="photo"
                name="photos"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                required
                onChange={(event) => handlePhotoChange(event.target.files)}
                className="sr-only"
              />
              <label
                htmlFor="photo"
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-input bg-card px-4 py-5 text-center transition-colors hover:border-primary hover:bg-secondary/60"
              >
                <UploadCloud className="mb-2 h-7 w-7 text-primary" />
                <span className="text-sm font-semibold text-foreground">Alege poze</span>
                <span className="mt-1 text-xs leading-5 text-muted-foreground">
                  JPG, PNG sau WebP, maximum 8 poze
                </span>
              </label>
              <p className="mt-3 text-sm text-muted-foreground">
                {selectedPhotoNames.length > 0
                  ? `${selectedPhotoNames.length} ${
                      selectedPhotoNames.length === 1 ? 'poză selectată' : 'poze selectate'
                    }`
                  : 'Nu ai selectat încă nicio poză.'}
              </p>
              {selectedPhotoNames.length > 0 ? (
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {selectedPhotoNames.join(', ')}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Mountain className="h-4 w-4 text-accent" />
            Locația
          </label>
          <Select value={mountainRange} onValueChange={setMountainRange} required>
            <SelectTrigger className="h-12 w-full rounded-xl bg-background">
              <SelectValue placeholder="Alege masivul" />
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
          <label className="flex items-center gap-2 text-sm font-medium text-foreground" htmlFor="capacity">
            <Users className="h-4 w-4 text-accent" />
            Capacitate oameni
          </label>
          <Input
            id="capacity"
            name="capacity"
            type="number"
            min="1"
            max="500"
            value={capacity}
            onChange={(event) => setCapacity(event.target.value)}
            placeholder="12"
            required
            className="h-12 rounded-xl bg-background"
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="flex items-center gap-2 text-sm font-medium text-foreground" htmlFor="pricePerNight">
            <Banknote className="h-4 w-4 text-accent" />
            Preț pe noapte
          </label>
          <Input
            id="pricePerNight"
            name="pricePerNight"
            type="number"
            min="1"
            max="5000"
            value={pricePerNight}
            onChange={(event) => setPricePerNight(event.target.value)}
            placeholder="120"
            required
            className="h-12 rounded-xl bg-background"
          />
          <p className="text-xs text-muted-foreground">Prețul este în RON pentru o persoană pe noapte.</p>
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium text-foreground" htmlFor="amenities">
            Facilitățile din locul de refugiu
          </label>
          <AmenitiesTagSelector
            inputId="amenities"
            availableAmenities={amenityOptions}
            selectedAmenities={selectedAmenities}
            onChange={setSelectedAmenities}
          />
          <p className="text-xs text-muted-foreground">
            Alege din facilitățile existente sau adaugă una nouă dacă nu apare în listă.
          </p>
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium text-foreground" htmlFor="description">
            Descrierea locului
          </label>
          <Textarea
            id="description"
            name="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Descrie locul, accesul, starea refugiului și ce ar trebui să știe turiștii."
            required
            minLength={10}
            className="min-h-28 rounded-xl bg-background"
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="flex items-center gap-2 text-sm font-medium text-foreground" htmlFor="phone">
            <Phone className="h-4 w-4 text-accent" />
            Numărul tău de telefon
          </label>
          <Input
            id="phone"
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
            required
            className="h-12 rounded-xl bg-background"
          />
          <p className="text-xs text-muted-foreground">
            Folosește un format valid, de exemplu +40 700 000 000 sau 0700 000 000.
          </p>
        </div>
      </div>

      <Button type="submit" size="lg" disabled={isSubmitting} className="h-12 w-full rounded-xl">
        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Trimite spre revizuire și aprobare
      </Button>
    </form>
  )
}
