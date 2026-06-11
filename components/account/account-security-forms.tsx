'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, Loader2, LockKeyhole, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface AccountSecurityFormsProps {
  currentEmail: string
}

export function AccountSecurityForms({ currentEmail }: AccountSecurityFormsProps) {
  const router = useRouter()
  const [email, setEmail] = useState(currentEmail)
  const [emailPassword, setEmailPassword] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [emailStatus, setEmailStatus] = useState('')
  const [passwordStatus, setPasswordStatus] = useState('')
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [isEmailSubmitting, setIsEmailSubmitting] = useState(false)
  const [isPasswordSubmitting, setIsPasswordSubmitting] = useState(false)

  const handleEmailSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setEmailError('')
    setEmailStatus('')
    setIsEmailSubmitting(true)

    const response = await fetch('/api/account', {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'email',
        email,
        currentPassword: emailPassword,
      }),
    })

    const data = await response.json().catch(() => null)
    setIsEmailSubmitting(false)

    if (!response.ok) {
      setEmailError(data?.error || 'Nu am putut schimba emailul.')
      return
    }

    setEmail(data?.user?.email || email)
    setEmailPassword('')
    setEmailStatus('Emailul a fost actualizat.')
    router.refresh()
  }

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPasswordError('')
    setPasswordStatus('')
    setIsPasswordSubmitting(true)

    const response = await fetch('/api/account', {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'password',
        currentPassword,
        newPassword,
        confirmPassword,
      }),
    })

    const data = await response.json().catch(() => null)
    setIsPasswordSubmitting(false)

    if (!response.ok) {
      setPasswordError(data?.error || 'Nu am putut schimba parola.')
      return
    }

    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setPasswordStatus('Parola a fost actualizată.')
    router.refresh()
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm lg:rounded-3xl lg:p-6">
      <h2 className="text-xl font-semibold text-foreground">Securitate cont</h2>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <form onSubmit={handleEmailSubmit} className="rounded-2xl border border-border bg-background p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Schimbă emailul</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Folosit pentru autentificare și afișare în cont.
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <div className="space-y-2">
              <Label htmlFor="account-email">Email nou</Label>
              <Input
                id="account-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                className="h-11 rounded-xl bg-card"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="account-email-password">Parola curentă</Label>
              <Input
                id="account-email-password"
                type="password"
                value={emailPassword}
                onChange={(event) => setEmailPassword(event.target.value)}
                autoComplete="current-password"
                className="h-11 rounded-xl bg-card"
              />
            </div>
          </div>

          <Button type="submit" disabled={isEmailSubmitting} className="mt-4 h-11 w-full rounded-xl">
            {isEmailSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Salvează emailul
          </Button>

          <FormMessage error={emailError} status={emailStatus} />
        </form>

        <form onSubmit={handlePasswordSubmit} className="rounded-2xl border border-border bg-background p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <LockKeyhole className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Schimbă parola</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Alege o parolă nouă de minimum 8 caractere.
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <div className="space-y-2">
              <Label htmlFor="current-password">Parola curentă</Label>
              <Input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                autoComplete="current-password"
                className="h-11 rounded-xl bg-card"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="new-password">Parola nouă</Label>
                <Input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  autoComplete="new-password"
                  className="h-11 rounded-xl bg-card"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirmă parola</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  autoComplete="new-password"
                  className="h-11 rounded-xl bg-card"
                />
              </div>
            </div>
          </div>

          <Button type="submit" disabled={isPasswordSubmitting} className="mt-4 h-11 w-full rounded-xl">
            {isPasswordSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Actualizează parola
          </Button>

          <FormMessage error={passwordError} status={passwordStatus} />
        </form>
      </div>
    </section>
  )
}

function FormMessage({ error, status }: { error: string; status: string }) {
  if (error) {
    return (
      <p className="mt-3 rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
        {error}
      </p>
    )
  }

  if (status) {
    return (
      <p className="mt-3 flex items-center gap-2 rounded-xl border border-accent/20 bg-accent/10 px-3 py-2 text-sm text-foreground">
        <CheckCircle2 className="h-4 w-4 text-accent" />
        {status}
      </p>
    )
  }

  return null
}
