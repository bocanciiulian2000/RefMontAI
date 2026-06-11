import { NextResponse, type NextRequest } from 'next/server'
import { isPastRoDate, parseRoDate } from '@/lib/date'
import { getReservationAvailability, getSoldOutReservationDates } from '@/lib/user-data'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const refugeId = request.nextUrl.searchParams.get('refugeId') || ''
  const date = request.nextUrl.searchParams.get('date') || ''

  if (!refugeId) {
    return NextResponse.json({ error: 'Refugiul este obligatoriu.' }, { status: 400 })
  }

  if (!date) {
    try {
      const soldOutDates = getSoldOutReservationDates(refugeId)

      return NextResponse.json({
        refugeId,
        soldOutDates,
      })
    } catch (error) {
      if (error instanceof Error && error.message === 'REFUGE_NOT_FOUND') {
        return NextResponse.json({ error: 'Refugiul nu există.' }, { status: 404 })
      }

      return NextResponse.json({ error: 'Nu am putut calcula datele blocate.' }, { status: 400 })
    }
  }

  if (!parseRoDate(date) || isPastRoDate(date)) {
    return NextResponse.json(
      { error: 'Data trebuie să fie validă, viitoare și în format dd/mm/yyyy.' },
      { status: 400 }
    )
  }

  try {
    const availability = getReservationAvailability(refugeId, date)

    return NextResponse.json({
      refugeId: availability.refuge.id,
      date,
      capacity: availability.capacity,
      reservedGuests: availability.reservedGuests,
      availableGuests: availability.availableGuests,
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'REFUGE_NOT_FOUND') {
      return NextResponse.json({ error: 'Refugiul nu există.' }, { status: 404 })
    }

    return NextResponse.json({ error: 'Nu am putut calcula disponibilitatea.' }, { status: 400 })
  }
}
