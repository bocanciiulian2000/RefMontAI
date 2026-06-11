import { randomUUID } from 'crypto'
import { getDb, type DbHostApplication } from '@/lib/db'

export const HOST_APPLICATION_CONFIRMATION =
  'Vei fi contactat de unul dintre reprezentantii nostrii, pentru mai multe detalii.'

export type HostApplicationStatus = 'pending' | 'approved' | 'rejected' | 'needs_changes'

export interface HostApplicationWithUser extends DbHostApplication {
  user_name: string
  user_email: string
}

export function createHostApplication(input: {
  id?: string
  userId: string
  placeName: string
  mountainRange: string
  capacity: number
  description: string
  pricePerNight: number
  amenities: string
  phone: string
  photoUrls: string[]
}) {
  const now = new Date().toISOString()
  const photoUrl = input.photoUrls[0] || ''
  const application: DbHostApplication = {
    id: input.id || randomUUID(),
    user_id: input.userId,
    place_name: input.placeName,
    mountain_range: input.mountainRange,
    capacity: input.capacity,
    description: input.description,
    price_per_night: input.pricePerNight,
    amenities: input.amenities,
    phone: input.phone,
    photo_url: photoUrl,
    photo_urls: JSON.stringify(input.photoUrls),
    status: 'pending',
    review_reason: null,
    created_at: now,
    updated_at: now,
    reviewed_at: null,
  }

  getDb().prepare(`
    INSERT INTO host_applications (
      id, user_id, place_name, mountain_range, capacity, description, price_per_night, amenities, phone,
      photo_url, photo_urls, status, review_reason, created_at, updated_at, reviewed_at
    )
    VALUES (
      @id, @user_id, @place_name, @mountain_range, @capacity, @description, @price_per_night, @amenities,
      @phone, @photo_url, @photo_urls, @status, @review_reason, @created_at, @updated_at, @reviewed_at
    )
  `).run(application)

  return application
}

export function getHostApplication(applicationId: string) {
  return getDb().prepare(`
    SELECT *
    FROM host_applications
    WHERE id = ?
  `).get(applicationId) as DbHostApplication | undefined
}

export function deleteHostApplication(applicationId: string) {
  getDb().prepare(`
    DELETE FROM host_applications
    WHERE id = ?
  `).run(applicationId)
}

export function clearHostApplicationPhotos(applicationId: string) {
  getDb().prepare(`
    UPDATE host_applications
    SET photo_url = '',
        photo_urls = '[]',
        updated_at = ?
    WHERE id = ?
  `).run(new Date().toISOString(), applicationId)
}

export function getHostApplications(): HostApplicationWithUser[] {
  return getDb().prepare(`
    SELECT
      host_applications.*,
      users.name AS user_name,
      users.email AS user_email
    FROM host_applications
    JOIN users ON users.id = host_applications.user_id
    ORDER BY host_applications.created_at DESC
  `).all() as HostApplicationWithUser[]
}

export function getHostApplicationsForUser(userId: string): DbHostApplication[] {
  return getDb().prepare(`
    SELECT *
    FROM host_applications
    WHERE user_id = ?
    ORDER BY created_at DESC
  `).all(userId) as DbHostApplication[]
}

export function updateHostApplicationStatus(
  applicationId: string,
  status: HostApplicationStatus,
  reason?: string | null,
) {
  const now = new Date().toISOString()

  getDb().prepare(`
    UPDATE host_applications
    SET status = ?,
        review_reason = ?,
        updated_at = ?,
        reviewed_at = ?
    WHERE id = ?
  `).run(status, reason || null, now, now, applicationId)

  return getDb().prepare(`
    SELECT
      host_applications.*,
      users.name AS user_name,
      users.email AS user_email
    FROM host_applications
    JOIN users ON users.id = host_applications.user_id
    WHERE host_applications.id = ?
  `).get(applicationId) as HostApplicationWithUser | undefined
}

export function updateHostApplicationRevision(input: {
  applicationId: string
  userId: string
  placeName: string
  mountainRange: string
  capacity: number
  description: string
  pricePerNight: number
  amenities: string
  phone: string
  photoUrls?: string[]
}) {
  const now = new Date().toISOString()
  const existingApplication = getDb().prepare(`
    SELECT *
    FROM host_applications
    WHERE id = ? AND user_id = ?
  `).get(input.applicationId, input.userId) as DbHostApplication | undefined

  if (!existingApplication) return null
  if (existingApplication.status !== 'needs_changes') {
    throw new Error('REVISION_NOT_ALLOWED')
  }

  const photoUrls = input.photoUrls && input.photoUrls.length > 0
    ? input.photoUrls
    : getHostApplicationPhotos(existingApplication)

  getDb().prepare(`
    UPDATE host_applications
    SET place_name = ?,
        mountain_range = ?,
        capacity = ?,
        description = ?,
        price_per_night = ?,
        amenities = ?,
        phone = ?,
        photo_url = ?,
        photo_urls = ?,
        status = 'pending',
        review_reason = NULL,
        updated_at = ?,
        reviewed_at = NULL
    WHERE id = ? AND user_id = ?
  `).run(
    input.placeName,
    input.mountainRange,
    input.capacity,
    input.description,
    input.pricePerNight,
    input.amenities,
    input.phone,
    photoUrls[0] || '',
    JSON.stringify(photoUrls),
    now,
    input.applicationId,
    input.userId,
  )

  return getHostApplication(input.applicationId)
}

export function splitAmenities(amenities: string) {
  return amenities
    .split(/[\n,]+/)
    .map((amenity) => amenity.trim())
    .filter(Boolean)
}

export function getHostApplicationPhotos(application: Pick<DbHostApplication, 'photo_url' | 'photo_urls'>) {
  if (application.photo_urls) {
    try {
      const photos = JSON.parse(application.photo_urls)
      if (Array.isArray(photos)) {
        const validPhotos = photos.filter((photo): photo is string => typeof photo === 'string' && photo.length > 0)
        if (validPhotos.length > 0) return validPhotos
      }
    } catch {
      // Fall back to the legacy single-photo field below.
    }
  }

  return application.photo_url ? [application.photo_url] : []
}
