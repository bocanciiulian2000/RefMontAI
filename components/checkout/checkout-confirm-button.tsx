'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useState } from 'react'
import { CheckCircle2, CreditCard, Loader2, LockKeyhole } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface CheckoutConfirmButtonProps {
  refugeId: string
  arrivalDate: string
  guests: number
  loginNext: string
  totalPrice: number
}

export function CheckoutConfirmButton({
  refugeId,
  arrivalDate,
  guests,
  loginNext,
  totalPrice,
}: CheckoutConfirmButtonProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState('')
  const [cardholderName, setCardholderName] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvc, setCardCvc] = useState('')

  const formatCardNumber = (value: string) =>
    value
      .replace(/\D/g, '')
      .slice(0, 16)
      .replace(/(.{4})/g, '$1 ')
      .trim()

  const formatExpiry = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4)

    if (digits.length <= 2) return digits

    return `${digits.slice(0, 2)}/${digits.slice(2)}`
  }

  const validatePayment = () => {
    const digits = cardNumber.replace(/\D/g, '')
    const expiryMatch = cardExpiry.match(/^(\d{2})\/(\d{2})$/)
    const cvcDigits = cardCvc.replace(/\D/g, '')

    if (cardholderName.trim().length < 3) {
      return 'Completează numele de pe card.'
    }

    if (digits.length !== 16) {
      return 'Numărul cardului trebuie să aibă 16 cifre.'
    }

    if (!expiryMatch) {
      return 'Data de expirare trebuie să fie în format MM/YY.'
    }

    const expiryMonth = Number(expiryMatch[1])
    const expiryYear = 2000 + Number(expiryMatch[2])
    const now = new Date()
    const cardExpiresAt = new Date(expiryYear, expiryMonth)

    if (expiryMonth < 1 || expiryMonth > 12 || cardExpiresAt <= now) {
      return 'Cardul introdus este expirat sau invalid.'
    }

    if (cvcDigits.length < 3) {
      return 'Codul CVC trebuie să aibă minimum 3 cifre.'
    }

    return ''
  }

  const handleConfirm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    const paymentError = validatePayment()
    if (paymentError) {
      setError(paymentError)
      return
    }

    setIsSubmitting(true)

    await new Promise((resolve) => setTimeout(resolve, 900))

    const response = await fetch('/api/reservations', {
      method: 'POST',
      credentials: 'include',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        refugeId,
        arrivalDate,
        nights: 1,
        guests,
      }),
    })

    const data = await response.json().catch(() => null)
    setIsSubmitting(false)

    if (response.status === 401) {
      router.push(`/login?next=${encodeURIComponent(loginNext)}`)
      return
    }

    if (!response.ok) {
      setError(data?.error || 'Nu am putut confirma rezervarea.')
      return
    }

    setIsSuccess(true)
    router.refresh()
  }

  if (isSuccess) {
    return (
      <div className="rounded-2xl border border-accent/25 bg-accent/10 p-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 text-accent" />
          <div>
            <h3 className="font-semibold text-foreground">Rezervarea a fost trimisă</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Cererea ta apare acum în cont. Statusul rămâne în așteptare până la confirmare.
            </p>
          </div>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <Button asChild className="rounded-xl">
            <Link href="/dashboard/rezervari">Vezi rezervările</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-xl">
            <Link href="/refugii">Caută alt refugiu</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleConfirm} className="rounded-2xl border border-border bg-card p-4 shadow-sm lg:rounded-3xl lg:p-6">
      <div className="mb-4 flex items-start justify-between gap-3 lg:mb-5 lg:gap-4">
        <div>
          <h2 className="text-lg font-bold text-foreground lg:text-xl">Plată cu cardul</h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground md:text-sm md:leading-6">
            Procesator fictiv pentru rezervările RefMontAI.
          </p>
        </div>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground md:h-11 md:w-11">
          <CreditCard className="h-4 w-4 md:h-5 md:w-5" />
        </div>
      </div>

      <div className="space-y-3 md:space-y-4">
        <div className="space-y-1.5 md:space-y-2">
          <label htmlFor="cardholder-name" className="text-sm font-medium text-foreground">
            Nume pe card
          </label>
          <input
            id="cardholder-name"
            value={cardholderName}
            onChange={(event) => setCardholderName(event.target.value)}
            autoComplete="cc-name"
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 md:h-12 md:px-4"
            placeholder="Nume Prenume"
          />
        </div>

        <div className="space-y-1.5 md:space-y-2">
          <label htmlFor="card-number" className="text-sm font-medium text-foreground">
            Număr card
          </label>
          <input
            id="card-number"
            value={cardNumber}
            onChange={(event) => setCardNumber(formatCardNumber(event.target.value))}
            inputMode="numeric"
            autoComplete="cc-number"
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 md:h-12 md:px-4"
            placeholder="1234 1234 1234 1234"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 md:gap-3">
          <div className="space-y-1.5 md:space-y-2">
            <label htmlFor="card-expiry" className="text-sm font-medium text-foreground">
              Expiră
            </label>
            <input
              id="card-expiry"
              value={cardExpiry}
              onChange={(event) => setCardExpiry(formatExpiry(event.target.value))}
              inputMode="numeric"
              autoComplete="cc-exp"
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 md:h-12 md:px-4"
              placeholder="MM/YY"
            />
          </div>

          <div className="space-y-1.5 md:space-y-2">
            <label htmlFor="card-cvc" className="text-sm font-medium text-foreground">
              CVC
            </label>
            <input
              id="card-cvc"
              value={cardCvc}
              onChange={(event) => setCardCvc(event.target.value.replace(/\D/g, '').slice(0, 4))}
              inputMode="numeric"
              autoComplete="cc-csc"
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 md:h-12 md:px-4"
              placeholder="123"
            />
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-background p-3 md:mt-5 md:p-4">
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm text-muted-foreground">Suma autorizată</span>
          <span className="text-lg font-bold text-foreground">{totalPrice} RON</span>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <LockKeyhole className="h-3.5 w-3.5" />
          Datele cardului nu sunt salvate.
        </div>
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="mt-4 h-10 w-full rounded-xl text-sm md:mt-5 md:h-12 md:text-base"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Se autorizează plata...
          </>
        ) : (
          'Plătește și confirmă'
        )}
      </Button>

      {error ? (
        <p className="mt-3 rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </form>
  )
}
