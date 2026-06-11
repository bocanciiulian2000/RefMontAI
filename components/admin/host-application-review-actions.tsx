'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { CheckCircle2, Clock3, Loader2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import type { HostApplicationStatus } from '@/lib/host-applications'

interface HostApplicationReviewActionsProps {
  applicationId: string
  status: string
}

export function HostApplicationReviewActions({
  applicationId,
  status,
}: HostApplicationReviewActionsProps) {
  const router = useRouter()
  const [pendingStatus, setPendingStatus] = useState<HostApplicationStatus | null>(null)
  const [reviewStatus, setReviewStatus] = useState<HostApplicationStatus | null>(null)
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const canReview = status === 'pending'

  const updateStatus = async (nextStatus: HostApplicationStatus, reviewReason = '') => {
    setPendingStatus(nextStatus)
    setError('')

    try {
      const response = await fetch(`/api/host-applications/${applicationId}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: nextStatus, reason: reviewReason }),
      })
      const data = await response.json().catch(() => null)

      if (!response.ok) {
        setError(data?.error || 'Statusul nu a putut fi actualizat.')
        return
      }

      router.refresh()
    } catch {
      setError('Statusul nu a putut fi actualizat.')
    } finally {
      setPendingStatus(null)
    }
  }

  const openReasonDialog = (nextStatus: HostApplicationStatus) => {
    setReason('')
    setError('')
    setReviewStatus(nextStatus)
  }

  const submitReason = () => {
    if (!reviewStatus) return

    if (reason.trim().length < 3) {
      setError('Scrie un motiv clar pentru utilizator.')
      return
    }

    updateStatus(reviewStatus, reason.trim())
    setReviewStatus(null)
  }

  if (!canReview) {
    return (
      <div className="rounded-xl border border-border bg-card/70 px-3 py-2 text-xs leading-5 text-muted-foreground">
        {status === 'rejected'
          ? 'Respins definitiv. Nu mai poți lua alte acțiuni.'
          : status === 'approved'
            ? 'Aprobat. Locul apare în refugii.'
            : 'Respins temporar. Așteaptă modificările utilizatorului.'}
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          disabled={pendingStatus !== null}
          onClick={() => updateStatus('approved')}
          className="rounded-xl"
        >
          {pendingStatus === 'approved' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle2 className="h-4 w-4" />
          )}
          Aprobă
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pendingStatus !== null}
          onClick={() => openReasonDialog('needs_changes')}
          className="rounded-xl"
        >
          {pendingStatus === 'needs_changes' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Clock3 className="h-4 w-4" />
          )}
          Respinge temporar
        </Button>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={pendingStatus !== null}
          onClick={() => openReasonDialog('rejected')}
          className="rounded-xl"
        >
          {pendingStatus === 'rejected' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <XCircle className="h-4 w-4" />
          )}
          Respinge
        </Button>
      </div>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}

      <Dialog open={reviewStatus !== null} onOpenChange={(open) => {
        if (!open) setReviewStatus(null)
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {reviewStatus === 'needs_changes' ? 'Respinge temporar cererea' : 'Respinge definitiv cererea'}
            </DialogTitle>
            <DialogDescription>
              Scrie motivul exact. Utilizatorul îl va primi în notificări și îl va vedea la locurile trimise.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder={
              reviewStatus === 'needs_changes'
                ? 'Ex: Lipsesc poze clare cu interiorul și facilitățile nu sunt suficient descrise.'
                : 'Ex: Locația nu poate fi verificată sau nu respectă criteriile RefMontAI.'
            }
            className="min-h-32 rounded-xl"
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setReviewStatus(null)}>
              Anulează
            </Button>
            <Button
              type="button"
              variant={reviewStatus === 'rejected' ? 'destructive' : 'default'}
              onClick={submitReason}
              disabled={pendingStatus !== null}
            >
              Trimite motivul
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
