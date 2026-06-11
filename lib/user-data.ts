import { randomUUID } from 'crypto'
import { getDb, type DbReservation } from '@/lib/db'
import { getCachedDbValue, invalidateDbCache } from '@/lib/db-cache'
import { isPastRoDate, parseRoDate, startOfToday } from '@/lib/date'
import { getRefugeById } from '@/lib/approved-refuges'

const USER_DATA_TTL_MS = 1000 * 30
const AVAILABILITY_TTL_MS = 1000 * 60

export interface ReservationWithRefuge extends DbReservation {
  refuge: NonNullable<ReturnType<typeof getRefugeById>>
}

export class ReservationCapacityError extends Error {
  availableGuests: number

  constructor(availableGuests: number) {
    super('INSUFFICIENT_CAPACITY')
    this.availableGuests = availableGuests
  }
}

export function syncCompletedReservations(database = getDb()) {
  const now = new Date().toISOString()

  const rows = database.prepare(`
    SELECT id, user_id, refuge_id, arrival_date
    FROM reservations
    WHERE status IN ('pending', 'confirmed')
  `).all() as Array<Pick<DbReservation, 'id' | 'user_id' | 'refuge_id' | 'arrival_date'>>

  const completedRows = rows.filter((reservation) => isPastRoDate(reservation.arrival_date))
  if (completedRows.length === 0) return

  const updateReservation = database.prepare(`
    UPDATE reservations
    SET status = 'completed',
        updated_at = ?
    WHERE id = ?
      AND status IN ('pending', 'confirmed')
  `)

  const updateTransaction = database.transaction(() => {
    for (const reservation of completedRows) {
      updateReservation.run(now, reservation.id)
    }
  })

  updateTransaction()

  invalidateDbCache('reservations', 'availability', 'soldout')
  for (const reservation of completedRows) {
    invalidateDbCache(
      `reservations:user:${reservation.user_id}`,
      `availability:${reservation.refuge_id}`,
      `soldout:${reservation.refuge_id}`,
    )
  }
}

export function getReservationsForUser(userId: string): ReservationWithRefuge[] {
  syncCompletedReservations()

  return getCachedDbValue(
    `reservations:user:${userId}`,
    USER_DATA_TTL_MS,
    ['reservations', `reservations:user:${userId}`],
    () => {
      const rows = getDb().prepare(`
        SELECT *
        FROM reservations
        WHERE user_id = ?
        ORDER BY created_at DESC
      `).all(userId) as DbReservation[]

      return rows
        .map((reservation) => {
          const refuge = getRefugeById(reservation.refuge_id)
          return refuge ? { ...reservation, refuge } : null
        })
        .filter((reservation): reservation is ReservationWithRefuge => Boolean(reservation))
    },
  )
}

export function getReservationForUser(userId: string, reservationId: string) {
  syncCompletedReservations()

  const reservation = getDb().prepare(`
    SELECT *
    FROM reservations
    WHERE id = ? AND user_id = ?
  `).get(reservationId, userId) as DbReservation | undefined

  if (!reservation) return null

  const refuge = getRefugeById(reservation.refuge_id)
  return refuge ? { ...reservation, refuge } : null
}

function getReservedGuestCount(
  refugeId: string,
  arrivalDate: string,
  database = getDb()
) {
  return getCachedDbValue(
    `availability:${refugeId}:${arrivalDate}`,
    AVAILABILITY_TTL_MS,
    ['availability', `availability:${refugeId}`],
    () => {
      const row = database.prepare(`
        SELECT COALESCE(SUM(guests), 0) AS reserved_guests
        FROM reservations
        WHERE refuge_id = ?
          AND arrival_date = ?
          AND status IN ('pending', 'confirmed')
      `).get(refugeId, arrivalDate) as { reserved_guests: number }

      return row.reserved_guests
    },
  )
}

export function getReservationAvailability(
  refugeId: string,
  arrivalDate: string,
  database = getDb()
) {
  const refuge = getRefugeById(refugeId)
  if (!refuge) {
    throw new Error('REFUGE_NOT_FOUND')
  }

  const reservedGuests = getReservedGuestCount(refuge.id, arrivalDate, database)
  const availableGuests = Math.max(0, refuge.capacity - reservedGuests)

  return {
    refuge,
    capacity: refuge.capacity,
    reservedGuests,
    availableGuests,
  }
}

export function getSoldOutReservationDates(
  refugeId: string,
  database = getDb()
) {
  const refuge = getRefugeById(refugeId)
  if (!refuge) {
    throw new Error('REFUGE_NOT_FOUND')
  }

  const rows = getCachedDbValue(
    `soldout:${refuge.id}`,
    AVAILABILITY_TTL_MS,
    ['soldout', `soldout:${refuge.id}`, `availability:${refuge.id}`],
    () => database.prepare(`
      SELECT arrival_date, COALESCE(SUM(guests), 0) AS reserved_guests
      FROM reservations
      WHERE refuge_id = ?
        AND status IN ('pending', 'confirmed')
      GROUP BY arrival_date
      HAVING reserved_guests >= ?
    `).all(refuge.id, refuge.capacity) as Array<{
      arrival_date: string
      reserved_guests: number
    }>,
  )

  const today = startOfToday()

  return rows
    .map((row) => row.arrival_date)
    .filter((date) => {
      const parsedDate = parseRoDate(date)
      return parsedDate ? parsedDate >= today : false
    })
}

export function createReservation(input: {
  userId: string
  refugeId: string
  arrivalDate: string
  nights: number
  guests: number
}) {
  const refuge = getRefugeById(input.refugeId)
  if (!refuge) {
    throw new Error('REFUGE_NOT_FOUND')
  }

  if (input.guests < 1 || input.guests > refuge.capacity) {
    throw new Error('INVALID_GUESTS')
  }

  if (input.nights !== 1) {
    throw new Error('INVALID_NIGHTS')
  }

  const database = getDb()
  const reservation = database.transaction(() => {
    const availability = getReservationAvailability(refuge.id, input.arrivalDate, database)

    if (input.guests > availability.availableGuests) {
      throw new ReservationCapacityError(availability.availableGuests)
    }

    const now = new Date().toISOString()
    const nextReservation = {
      id: randomUUID(),
      user_id: input.userId,
      refuge_id: refuge.id,
      arrival_date: input.arrivalDate,
      nights: input.nights,
      guests: input.guests,
      total_price: refuge.pricePerNight * input.nights * input.guests,
      status: 'pending',
      created_at: now,
      updated_at: now,
      cancelled_at: null,
    }

    database.prepare(`
      INSERT INTO reservations (
        id, user_id, refuge_id, arrival_date, nights, guests, total_price, status, created_at, updated_at, cancelled_at
      )
      VALUES (
        @id, @user_id, @refuge_id, @arrival_date, @nights, @guests, @total_price, @status, @created_at, @updated_at, @cancelled_at
      )
    `).run(nextReservation)

    return nextReservation
  })()

  invalidateDbCache(
    'reservations',
    `reservations:user:${input.userId}`,
    `availability:${refuge.id}`,
    `soldout:${refuge.id}`,
  )

  return { ...reservation, refuge }
}

export function cancelReservationForUser(userId: string, reservationId: string) {
  const existingReservation = getReservationForUser(userId, reservationId)
  if (!existingReservation) {
    return null
  }

  if (existingReservation.status === 'completed') {
    throw new Error('RESERVATION_COMPLETED')
  }

  if (isPastRoDate(existingReservation.arrival_date)) {
    syncCompletedReservations()
    throw new Error('RESERVATION_COMPLETED')
  }

  if (existingReservation.status === 'cancelled') {
    return existingReservation
  }

  const now = new Date().toISOString()

  getDb().prepare(`
    UPDATE reservations
    SET status = 'cancelled',
        cancelled_at = ?,
        updated_at = ?
    WHERE id = ?
      AND user_id = ?
      AND status IN ('pending', 'confirmed')
  `).run(now, now, reservationId, userId)

  invalidateDbCache(
    'reservations',
    `reservations:user:${userId}`,
    `availability:${existingReservation.refuge_id}`,
    `soldout:${existingReservation.refuge_id}`,
  )

  return getReservationForUser(userId, reservationId)
}

export function getFavoritesForUser(userId: string) {
  return getCachedDbValue(
    `favorites:user:${userId}`,
    USER_DATA_TTL_MS,
    ['favorites', `favorites:user:${userId}`],
    () => {
      const rows = getDb().prepare(`
        SELECT refuge_id, created_at
        FROM favorites
        WHERE user_id = ?
        ORDER BY created_at DESC
      `).all(userId) as Array<{ refuge_id: string; created_at: string }>

      return rows
        .map((favorite) => {
          const refuge = getRefugeById(favorite.refuge_id)
          return refuge ? { ...favorite, refuge } : null
        })
        .filter((favorite): favorite is { refuge_id: string; created_at: string; refuge: NonNullable<ReturnType<typeof getRefugeById>> } => Boolean(favorite))
    },
  )
}

export function isFavorite(userId: string, refugeId: string) {
  return getCachedDbValue(
    `favorite:${userId}:${refugeId}`,
    USER_DATA_TTL_MS,
    ['favorites', `favorites:user:${userId}`],
    () => {
      const favorite = getDb().prepare(`
        SELECT 1
        FROM favorites
        WHERE user_id = ? AND refuge_id = ?
      `).get(userId, refugeId)

      return Boolean(favorite)
    },
  )
}

export function toggleFavorite(userId: string, refugeId: string) {
  const refuge = getRefugeById(refugeId)
  if (!refuge) {
    throw new Error('REFUGE_NOT_FOUND')
  }

  if (isFavorite(userId, refugeId)) {
    getDb().prepare('DELETE FROM favorites WHERE user_id = ? AND refuge_id = ?').run(userId, refugeId)
    invalidateDbCache('favorites', `favorites:user:${userId}`)
    return { favorite: false, refuge }
  }

  getDb().prepare(`
    INSERT INTO favorites (user_id, refuge_id, created_at)
    VALUES (?, ?, ?)
  `).run(userId, refugeId, new Date().toISOString())

  invalidateDbCache('favorites', `favorites:user:${userId}`)
  return { favorite: true, refuge }
}
