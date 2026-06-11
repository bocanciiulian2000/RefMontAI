'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  CalendarCheck,
  Heart,
  Home,
  LogIn,
  LogOut,
  Settings,
  ShieldCheck,
  UserRound,
  UserPlus,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getFirstName } from '@/lib/user-display'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface AccountMenuProps {
  mobile?: boolean
  onNavigate?: () => void
}

interface AuthUser {
  name: string
  email: string
}

export function AccountMenu({ mobile = false, onNavigate }: AccountMenuProps) {
  const router = useRouter()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  useEffect(() => {
    let active = true

    fetch('/api/auth/me', {
      credentials: 'include',
      cache: 'no-store',
    })
      .then(async (response) => {
        if (!active) return
        if (!response.ok) {
          setUser(null)
          return
        }

        const data = await response.json()
        setUser(data.user)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const handleLogout = async () => {
    setIsLoggingOut(true)
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
    setUser(null)
    setIsLoggingOut(false)
    onNavigate?.()
    router.push('/login')
    router.refresh()
  }

  const displayName = user ? getFirstName(user.name) : ''
  const triggerLabel = displayName || (isLoading ? 'Se verifică...' : 'Cont utilizator')

  const trigger = mobile ? (
    <Button type="button" variant={user ? 'default' : 'outline'} className="w-full justify-start gap-2">
      <UserRound className="h-4 w-4" />
      <span className="truncate">{triggerLabel}</span>
    </Button>
  ) : user ? (
    <Button
      type="button"
      variant="default"
      className="max-w-[180px] rounded-xl px-3"
      aria-label={`Cont ${displayName}`}
      title={displayName}
    >
      <UserRound className="h-4 w-4" />
      <span className="truncate">{displayName}</span>
    </Button>
  ) : (
    <Button
      type="button"
      variant={user ? 'default' : 'outline'}
      size="icon"
      aria-label="Cont utilizator"
      title="Cont utilizator"
    >
      <UserRound className="h-4 w-4" />
    </Button>
  )

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {user ? (
          <>
            <DropdownMenuLabel>
              <span className="block truncate">{displayName}</span>
              <span className="block truncate text-xs font-normal text-muted-foreground">{user.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard/setari-cont" onClick={onNavigate} className="cursor-pointer">
                <Settings className="h-4 w-4" />
                Setări cont
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/dashboard/rezervari" onClick={onNavigate} className="cursor-pointer">
                <CalendarCheck className="h-4 w-4" />
                Rezervări
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/dashboard/favorite" onClick={onNavigate} className="cursor-pointer">
                <Heart className="h-4 w-4" />
                Favorite
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/dashboard/locuri-trimise" onClick={onNavigate} className="cursor-pointer">
                <Home className="h-4 w-4" />
                Locuri trimise
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/dashboard/admin" onClick={onNavigate} className="cursor-pointer">
                <ShieldCheck className="h-4 w-4" />
                Admin
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={(event) => {
                event.preventDefault()
                handleLogout()
              }}
              variant="destructive"
              disabled={isLoggingOut}
              className="cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              {isLoggingOut ? 'Se deconectează...' : 'Deconectare'}
            </DropdownMenuItem>
          </>
        ) : (
          <>
            <DropdownMenuLabel>{isLoading ? 'Se verifica sesiunea...' : 'Cont RefMontAI'}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/login?next=/dashboard" onClick={onNavigate} className="cursor-pointer">
                <LogIn className="h-4 w-4" />
                Autentificare
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/register?next=/dashboard" onClick={onNavigate} className="cursor-pointer">
                <UserPlus className="h-4 w-4" />
                Creează cont
              </Link>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
