'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function FavoritesNavButton() {
  const [favoriteCount, setFavoriteCount] = useState(0)

  useEffect(() => {
    const loadFavoriteCount = () => {
      fetch('/api/favorites', {
        credentials: 'include',
        cache: 'no-store',
      })
        .then(async (response) => {
          if (!response.ok) return

          const data = await response.json()
          setFavoriteCount(Array.isArray(data.favorites) ? data.favorites.length : 0)
        })
        .catch(() => undefined)
    }

    loadFavoriteCount()
    window.addEventListener('favorites:updated', loadFavoriteCount)

    return () => window.removeEventListener('favorites:updated', loadFavoriteCount)
  }, [])

  return (
    <Button
      asChild
      variant="outline"
      size="icon"
      className="relative"
      aria-label="Favorite"
      title="Favorite"
    >
      <Link href="/dashboard/favorite">
        <Heart className="h-4 w-4" />
        {favoriteCount > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
            {favoriteCount > 9 ? '9+' : favoriteCount}
          </span>
        ) : null}
      </Link>
    </Button>
  )
}
