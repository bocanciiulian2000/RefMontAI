import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { createReservation, getReservationsForUser, ReservationCapacityError } from '@/lib/user-data'
import { isPastRoDate, parseRoDate } from '@/lib/date'
import { getRequestUser } from '@/lib/request-auth'

export const runtime = 'nodejs'

const reservationSchema = z.object({
  refugeId: z.string().min(1),
  arrivalDate: z.string().regex(/^\d{2}\/\d{2}\/\d{4}$/, 'Data trebuie să fie în format dd/mm/yyyy.'),
  nights: z.literal(1, { errorMap: () => ({ message: 'Rezervarea este disponibilă doar pentru o zi.' }) }),
  guests: z.number().int().min(1),
})

export async function GET(request: NextRequest) {
  const user = getRequestUser(request)
  if (!user) {
    return NextResponse.json({ error: 'Autentificare necesara.' }, { status: 401 })
  }

  return NextResponse.json({ reservations: getReservationsForUser(user.id) })
}

export async function POST(request: NextRequest) {
  const user = getRequestUser(request)
  if (!user) {
    return NextResponse.json({ error: 'Autentificare necesara.' }, { status: 401 })
  }

  const parsed = reservationSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Date rezervare invalide.' },
      { status: 400 }
    )
  }

  if (!parseRoDate(parsed.data.arrivalDate) || isPastRoDate(parsed.data.arrivalDate)) {
    return NextResponse.json(
      { error: 'Nu poți rezerva pentru o dată trecută sau invalidă.' },
      { status: 400 }
    )
  }

  try {
    const reservation = createReservation({
      userId: user.id,
      refugeId: parsed.data.refugeId,
      arrivalDate: parsed.data.arrivalDate,
      nights: parsed.data.nights,
      guests: parsed.data.guests,
    })

    return NextResponse.json({ reservation }, { status: 201 })
  } catch (error) {
    if (error instanceof Error && error.message === 'REFUGE_NOT_FOUND') {
      return NextResponse.json({ error: 'Refugiul nu exista.' }, { status: 404 })
    }

    if (error instanceof ReservationCapacityError) {
      const availableGuests = error.availableGuests

      return NextResponse.json(
        {
          error: availableGuests > 0
            ? `Pentru data aleasă mai sunt disponibile doar ${availableGuests} ${
                availableGuests === 1 ? 'loc' : 'locuri'
              }.`
            : 'Pentru data aleasă nu mai sunt locuri disponibile.',
          availableGuests,
        },
        { status: 409 }
      )
    }

    return NextResponse.json({ error: 'Nu am putut crea rezervarea.' }, { status: 400 })
  }
}
