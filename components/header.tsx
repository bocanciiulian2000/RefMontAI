'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Home, Menu, X, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { AccountMenu } from '@/components/account-menu'
import { FavoritesNavButton } from '@/components/favorites-nav-button'
import { NotificationsMenu } from '@/components/notifications-menu'

const navItems = [
  { href: '/', label: 'Acasă' },
  { href: '/refugii', label: 'Refugii' },
  { href: '/despre', label: 'Despre' },
  { href: '/contact', label: 'Contact' },
]

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    let active = true

    fetch('/api/auth/me', {
      credentials: 'include',
      cache: 'no-store',
    })
      .then((response) => {
        if (active) setIsLoggedIn(response.ok)
      })
      .catch(() => {
        if (active) setIsLoggedIn(false)
      })

    return () => {
      active = false
    }
  }, [])

  const isActivePath = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <header className="sticky top-0 z-50 w-full px-3 py-2 lg:px-8 lg:py-4">
      <nav className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-white/30 bg-white/20 px-4 py-2 shadow-2xl shadow-foreground/10 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/15 lg:px-8 lg:py-3">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center">
          <Image
            src="/logo.png"
            alt="RefMontAI"
            width={108}
            height={81}
            loading="eager"
            fetchPriority="high"
            className="block h-auto w-20 object-contain lg:w-[108px]"
          />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 lg:flex">
          {navItems.map((item) => {
            const isActive = isActivePath(item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'relative py-2 text-sm font-medium transition-colors after:absolute after:bottom-0 after:left-0 after:h-0.5 after:rounded-full after:bg-primary after:transition-all after:duration-200 hover:text-foreground',
                  isActive
                    ? 'text-foreground after:w-full'
                    : 'text-muted-foreground after:w-0 hover:after:w-full'
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </div>

        {/* Actions */}
        <div className="hidden items-center gap-4 lg:flex">
          {isLoggedIn ? <NotificationsMenu /> : null}
          {isLoggedIn ? <FavoritesNavButton /> : null}
          <Link href="/chat">
            <Button variant="outline" className="gap-2">
              <MessageCircle className="h-4 w-4" />
              Asistent AI
            </Button>
          </Link>
          {isLoggedIn ? (
            <Button asChild className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
              <Link href="/devino-gazda">
                <Home className="h-4 w-4" />
                Devino gazdă
              </Link>
            </Button>
          ) : null}
          <AccountMenu />
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          {isLoggedIn ? <NotificationsMenu /> : null}
          {isLoggedIn ? <FavoritesNavButton /> : null}
          <Link href="/chat">
            <Button variant="outline" size="sm" className="h-9 rounded-full px-3 text-xs">
              <MessageCircle className="h-4 w-4" />
              AI
            </Button>
          </Link>
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card/80"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Închide meniul' : 'Deschide meniul'}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5 text-foreground" />
            ) : (
              <Menu className="h-5 w-5 text-foreground" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="mx-auto mt-3 max-w-7xl lg:hidden">
          <div className="space-y-1 rounded-3xl border border-white/30 bg-white/20 px-4 py-4 shadow-2xl shadow-foreground/10 backdrop-blur-2xl">
            {navItems.map((item) => {
              const isActive = isActivePath(item.href)

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'relative block rounded-lg px-3 py-2 text-base font-medium transition-colors after:absolute after:bottom-1 after:left-3 after:h-0.5 after:rounded-full after:bg-primary after:transition-all after:duration-200 hover:bg-secondary hover:text-foreground',
                    isActive
                      ? 'bg-secondary text-foreground after:w-10'
                      : 'text-muted-foreground after:w-0'
                  )}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              )
            })}
            <div className="flex flex-col gap-2 pt-4">
              {isLoggedIn ? (
                <Button asChild className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                  <Link href="/devino-gazda" onClick={() => setMobileMenuOpen(false)}>
                    <Home className="h-4 w-4" />
                    Devino gazdă
                  </Link>
                </Button>
              ) : null}
              <AccountMenu mobile onNavigate={() => setMobileMenuOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
