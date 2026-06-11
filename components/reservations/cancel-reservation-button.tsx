'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Loader2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface CancelReservationButtonProps {
  reservationId: string
  disabled?: boolean
}

export function CancelReservationButton({
  reservationId,
  disabled = false,
}: CancelReservationButtonProps) {
  const router = useRouter()
  const [isCancelling, setIsCancelling] = useState(false)
  const [error, setError] = useState('')

  const handleCancel = async () => {
    if (disabled || isCancelling) return

    const confirmed = window.confirm('Sigur vrei să anulezi această rezervare?')
    if (!confirmed) return

    setIsCancelling(true)
    setError('')

    const response = await fetch(`/api/reservations/${encodeURIComponent(reservationId)}`, {
      method: 'DELETE',
      credentials: 'include',
      cache: 'no-store',
    })

    const data = await response.json().catch(() => null)
    setIsCancelling(false)

    if (!response.ok) {
      setError(data?.error || 'Nu am putut anula rezervarea.')
      return
    }

    router.refresh()
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || isCancelling}
        onClick={handleCancel}
        className="rounded-xl border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
      >
        {isCancelling ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <XCircle className="h-4 w-4" />
        )}
        Anulează
      </Button>
      {error ? (
        <p className="max-w-52 text-xs leading-5 text-destructive">{error}</p>
      ) : null}
    </div>
  )
}
