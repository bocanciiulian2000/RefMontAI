'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { FormEvent, useState } from 'react'
import { LogIn, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface AuthFormProps {
  mode: 'login' | 'register'
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = searchParams.get('next') || '/dashboard'
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const isRegister = mode === 'register'

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)
    const payload = {
      name: String(formData.get('name') || ''),
      email: String(formData.get('email') || ''),
      password: String(formData.get('password') || ''),
    }

    const response = await fetch(isRegister ? '/api/auth/register' : '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(isRegister ? payload : { email: payload.email, password: payload.password }),
    })

    const data = await response.json().catch(() => null)
    setIsSubmitting(false)

    if (!response.ok) {
      setError(data?.error || 'A apărut o eroare. Încearcă din nou.')
      return
    }

    router.push(next)
    router.refresh()
  }

  return (
    <div className="w-full max-w-md rounded-xl border border-border bg-card p-4 shadow-lg md:p-6">
      <div className="mb-6">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          {isRegister ? <UserPlus className="h-5 w-5" /> : <LogIn className="h-5 w-5" />}
        </div>
        <h1 className="text-2xl font-bold text-foreground">
          {isRegister ? 'Creează cont RefMontAI' : 'Intră în cont'}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {isRegister
            ? 'Salvează refugii, trimite cereri de rezervare și urmărește planurile tale montane.'
            : 'Continuă rezervarea, vezi dashboard-ul și gestionează refugiile salvate.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {isRegister ? (
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium text-foreground">
              Nume
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              autoComplete="name"
              className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Numele tău"
            />
          </div>
        ) : null}

        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium text-foreground">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="email@exemplu.ro"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium text-foreground">
            Parolă
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={isRegister ? 8 : 1}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder={isRegister ? 'Minim 8 caractere' : 'Parola ta'}
          />
        </div>

        {error ? (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        ) : null}

        <Button type="submit" disabled={isSubmitting} className="h-12 w-full">
          {isSubmitting ? 'Se procesează...' : isRegister ? 'Creează cont' : 'Autentifică-te'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {isRegister ? 'Ai deja cont?' : 'Nu ai cont încă?'}{' '}
        <Link
          href={`${isRegister ? '/login' : '/register'}?next=${encodeURIComponent(next)}`}
          className="font-medium text-primary hover:underline"
        >
          {isRegister ? 'Intră în cont' : 'Creează unul'}
        </Link>
      </p>
    </div>
  )
}
