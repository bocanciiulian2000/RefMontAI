import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { getFavoritesForUser, isFavorite, toggleFavorite } from '@/lib/user-data'
import { getRequestUser } from '@/lib/request-auth'

export const runtime = 'nodejs'

const favoriteSchema = z.object({
  refugeId: z.string().min(1),
})

export async function GET(request: NextRequest) {
  const user = getRequestUser(request)
  if (!user) {
    return NextResponse.json({ error: 'Autentificare necesara.' }, { status: 401 })
  }

  const refugeId = request.nextUrl.searchParams.get('refugeId')
  if (refugeId) {
    return NextResponse.json({ favorite: isFavorite(user.id, refugeId) })
  }

  return NextResponse.json({ favorites: getFavoritesForUser(user.id) })
}

export async function POST(request: NextRequest) {
  const user = getRequestUser(request)
  if (!user) {
    return NextResponse.json({ error: 'Autentificare necesara.' }, { status: 401 })
  }

  const parsed = favoriteSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Refugiu invalid.' }, { status: 400 })
  }

  try {
    return NextResponse.json(toggleFavorite(user.id, parsed.data.refugeId))
  } catch (error) {
    if (error instanceof Error && error.message === 'REFUGE_NOT_FOUND') {
      return NextResponse.json({ error: 'Refugiul nu exista.' }, { status: 404 })
    }

    return NextResponse.json({ error: 'Nu am putut actualiza favoritele.' }, { status: 500 })
  }
}
