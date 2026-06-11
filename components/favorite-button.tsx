'use client'

import { MouseEvent, useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Heart } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FavoriteButtonProps {
  refugeId: string
}

export function FavoriteButton({ refugeId }: FavoriteButtonProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [isFavorite, setIsFavorite] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [hasCheckedAuth, setHasCheckedAuth] = useState(false)

  useEffect(() => {
    let active = true

    fetch(`/api/favorites?refugeId=${encodeURIComponent(refugeId)}`, {
      credentials: 'include',
      cache: 'no-store',
    })
      .then(async (response) => {
        if (!active) return
        if (response.status === 401) {
          setIsAuthenticated(false)
          return
        }

        const data = await response.json()
        setIsAuthenticated(true)
        setIsFavorite(Boolean(data.favorite))
      })
      .catch(() => {
        if (active) setIsAuthenticated(false)
      })
      .finally(() => {
        if (active) setHasCheckedAuth(true)
      })

    return () => {
      active = false
    }
  }, [refugeId])

  const handleToggle = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    event.stopPropagation()

    if (isLoading || !hasCheckedAuth) return

    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`)
      return
    }

    setIsLoading(true)
    const response = await fetch('/api/favorites', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refugeId }),
    })

    setIsLoading(false)

    if (response.status === 401) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`)
      return
    }

    if (response.ok) {
      const data = await response.json()
      setIsFavorite(Boolean(data.favorite))
      window.dispatchEvent(new Event('favorites:updated'))
      router.refresh()
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isLoading || !hasCheckedAuth}
      className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card/90 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-card disabled:opacity-60 md:right-3 md:top-3 md:h-10 md:w-10"
      aria-label={
        !isAuthenticated
          ? 'Autentifică-te pentru a adăuga la favorite'
          : isFavorite
            ? 'Șterge de la favorite'
            : 'Adaugă la favorite'
      }
      title={
        !isAuthenticated
          ? 'Autentifică-te pentru a adăuga la favorite'
          : isFavorite
            ? 'Șterge de la favorite'
            : 'Adaugă la favorite'
      }
    >
      <Heart className={cn('h-4 w-4 md:h-5 md:w-5', isFavorite && 'fill-primary text-primary')} />
    </button>
  )
}
