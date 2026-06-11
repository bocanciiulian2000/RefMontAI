import { NextResponse, type NextRequest } from 'next/server'
import { cancelReservationForUser } from '@/lib/user-data'
import { getRequestUser } from '@/lib/request-auth'

export const runtime = 'nodejs'

interface ReservationRouteContext {
  params: Promise<{ id: string }>
}

export async function DELETE(request: NextRequest, context: ReservationRouteContext) {
  const user = getRequestUser(request)
  if (!user) {
    return NextResponse.json({ error: 'Autentificare necesara.' }, { status: 401 })
  }

  const { id } = await context.params
  let reservation

  try {
    reservation = cancelReservationForUser(user.id, id)
  } catch (error) {
    if (error instanceof Error && error.message === 'RESERVATION_COMPLETED') {
      return NextResponse.json(
        { error: 'Rezervarea este deja completată și nu mai poate fi anulată.' },
        { status: 409 },
      )
    }

    return NextResponse.json({ error: 'Nu am putut anula rezervarea.' }, { status: 500 })
  }

  if (!reservation) {
    return NextResponse.json({ error: 'Rezervarea nu exista.' }, { status: 404 })
  }

  return NextResponse.json({ reservation })
}
