import { getDb, type DbHostApplication } from '@/lib/db'
import {
  getHostApplicationPhotos,
  splitAmenities,
} from '@/lib/host-applications'
import {
  mountainRanges,
  refuges as staticRefuges,
  type Refuge,
} from '@/lib/refuges-data'

const mountainCoordinates: Record<string, { lat: number; lng: number }> = {
  'Munții Făgărașului': { lat: 45.6, lng: 24.72 },
  'Munții Bucegi': { lat: 45.38, lng: 25.48 },
  'Munții Piatra Craiului': { lat: 45.5, lng: 25.22 },
  'Munții Retezat': { lat: 45.36, lng: 22.86 },
  'Munții Rodnei': { lat: 47.55, lng: 24.82 },
  'Munții Parâng': { lat: 45.34, lng: 23.54 },
  'Munții Iezer-Păpușa': { lat: 45.49, lng: 25.04 },
  'Munții Vrancei': { lat: 45.84, lng: 26.52 },
  'Munții Căpățânii / Buila-Vânturarița': { lat: 45.24, lng: 24.09 },
  'Munții Cozia': { lat: 45.32, lng: 24.33 },
  'Munții Călimani': { lat: 47.16, lng: 25.18 },
  'Munții Godeanu': { lat: 45.25, lng: 22.72 },
  'Munții Cindrel / Cibin': { lat: 45.61, lng: 23.82 },
  'Munții Șureanu': { lat: 45.42, lng: 23.37 },
  'Munții Ciucaș': { lat: 45.5, lng: 25.95 },
}

function approvedApplicationToRefuge(application: DbHostApplication, index: number): Refuge {
  const images = getHostApplicationPhotos(application)
  const amenities = splitAmenities(application.amenities)
  const coordinates = mountainCoordinates[application.mountain_range] || { lat: 45.7, lng: 24.9 }

  return {
    id: `gazda-${application.id}`,
    name: application.place_name,
    mountainRange: application.mountain_range,
    altitude: 1200,
    capacity: application.capacity,
    pricePerNight: application.price_per_night && application.price_per_night > 0 ? application.price_per_night : 50,
    amenities: amenities.length > 0 ? amenities : ['Refugiu gazdă'],
    description: application.description?.trim()
      || `Loc de refugiu propus de gazdă și aprobat de RefMontAI în ${application.mountain_range}. Detaliile sunt verificate de echipa de admin înainte să apară în listă.`,
    coordinates,
    rating: Number((4.6 + (index % 3) * 0.1).toFixed(1)),
    reviewCount: 0,
    image: images[0] || '/placeholder.jpg',
    images: images.length > 0 ? images : ['/placeholder.jpg'],
    difficulty: 'mediu',
  }
}

export function getApprovedHostRefuges(): Refuge[] {
  const rows = getDb().prepare(`
    SELECT *
    FROM host_applications
    WHERE status = 'approved'
    ORDER BY reviewed_at DESC, created_at DESC
  `).all() as DbHostApplication[]

  return rows.map(approvedApplicationToRefuge)
}

export function getAllRefuges(): Refuge[] {
  return [...getApprovedHostRefuges(), ...staticRefuges]
}

export function getRefugeById(id: string): Refuge | undefined {
  if (!id.startsWith('gazda-')) {
    return staticRefuges.find((refuge) => refuge.id === id)
  }

  return getApprovedHostRefuges().find((refuge) => refuge.id === id)
}

export function getFeaturedRefuges() {
  return [...getAllRefuges()]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 6)
}

export { mountainRanges }
