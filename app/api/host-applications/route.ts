import { randomUUID } from 'crypto'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import { NextResponse, type NextRequest } from 'next/server'
import {
  createHostApplication,
  HOST_APPLICATION_CONFIRMATION,
  splitAmenities,
} from '@/lib/host-applications'
import { isValidPhoneNumber, normalizePhoneNumberInput, PHONE_ERROR_MESSAGE } from '@/lib/phone'
import { getRequestUser } from '@/lib/request-auth'
import { mountainRanges } from '@/lib/refuges-data'

export const runtime = 'nodejs'

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024
const MAX_PHOTO_COUNT = 8
const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

function getTextField(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

function jsonError(error: string, status = 400) {
  return NextResponse.json({ error }, { status })
}

export async function POST(request: NextRequest) {
  const user = getRequestUser(request)
  if (!user) {
    return jsonError('Autentificare necesara.', 401)
  }

  const formData = await request.formData().catch(() => null)
  if (!formData) {
    return jsonError('Datele formularului nu au putut fi citite.')
  }

  const placeName = getTextField(formData, 'placeName')
  const mountainRange = getTextField(formData, 'mountainRange')
  const description = getTextField(formData, 'description')
  const amenities = splitAmenities(getTextField(formData, 'amenities')).join(', ')
  const phone = normalizePhoneNumberInput(getTextField(formData, 'phone'))
  const capacity = Number(getTextField(formData, 'capacity'))
  const pricePerNight = Number(getTextField(formData, 'pricePerNight'))
  const photos = formData.getAll('photos').filter((photo): photo is File => photo instanceof File && photo.size > 0)

  if (placeName.length < 2) {
    return jsonError('Numele locului de refugiu este obligatoriu.')
  }

  if (!mountainRanges.includes(mountainRange)) {
    return jsonError('Alege un masiv montan valid.')
  }

  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 500) {
    return jsonError('Capacitatea trebuie să fie între 1 și 500 de persoane.')
  }

  if (description.length < 10) {
    return jsonError('Descrierea locului trebuie să aibă cel puțin 10 caractere.')
  }

  if (!Number.isInteger(pricePerNight) || pricePerNight < 1 || pricePerNight > 5000) {
    return jsonError('Prețul pe noapte trebuie să fie între 1 și 5000 RON.')
  }

  if (splitAmenities(amenities).length === 0) {
    return jsonError('Selectează sau adaugă cel puțin o facilitate.')
  }

  if (!isValidPhoneNumber(phone)) {
    return jsonError(PHONE_ERROR_MESSAGE)
  }

  if (photos.length === 0) {
    return jsonError('Adaugă cel puțin o poză cu locul de refugiu.')
  }

  if (photos.length > MAX_PHOTO_COUNT) {
    return jsonError(`Poți adăuga maximum ${MAX_PHOTO_COUNT} poze.`)
  }

  for (const photo of photos) {
    if (!IMAGE_EXTENSIONS[photo.type]) {
      return jsonError('Pozele trebuie să fie JPG, PNG sau WebP.')
    }

    if (photo.size > MAX_IMAGE_SIZE_BYTES) {
      return jsonError('Fiecare poză trebuie să aibă maximum 5MB.')
    }
  }

  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'host-applications')
  const applicationId = randomUUID()
  const applicationDir = path.join(uploadDir, applicationId)
  const photoUrls: string[] = []

  await mkdir(applicationDir, { recursive: true })

  for (const [index, photo] of photos.entries()) {
    const extension = IMAGE_EXTENSIONS[photo.type]
    const bytes = Buffer.from(await photo.arrayBuffer())
    const filename = `poza-${index + 1}-${randomUUID()}.${extension}`

    await writeFile(path.join(applicationDir, filename), bytes)
    photoUrls.push(`/uploads/host-applications/${applicationId}/${filename}`)
  }

  await writeFile(
    path.join(applicationDir, 'detalii.json'),
    JSON.stringify(
      {
        id: applicationId,
        userId: user.id,
        placeName,
        mountainRange,
        capacity,
        description,
        pricePerNight,
        amenities,
        phone,
        photoUrls,
        createdAt: new Date().toISOString(),
      },
      null,
      2,
    ),
  )

  const application = createHostApplication({
    id: applicationId,
    userId: user.id,
    placeName,
    mountainRange,
    capacity,
    description,
    pricePerNight,
    amenities,
    phone,
    photoUrls,
  })

  return NextResponse.json(
    {
      application,
      message: HOST_APPLICATION_CONFIRMATION,
    },
    { status: 201 },
  )
}
