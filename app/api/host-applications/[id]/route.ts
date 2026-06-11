import { NextResponse, type NextRequest } from 'next/server'
import { rm } from 'fs/promises'
import path from 'path'
import {
  clearHostApplicationPhotos,
  getHostApplicationPhotos,
  getHostApplication,
  updateHostApplicationStatus,
  type HostApplicationStatus,
} from '@/lib/host-applications'
import { getRequestAdminUser } from '@/lib/admin-auth'
import { createNotification } from '@/lib/notifications'

export const runtime = 'nodejs'

interface HostApplicationRouteContext {
  params: Promise<{ id: string }>
}

const validStatuses: HostApplicationStatus[] = ['pending', 'approved', 'rejected', 'needs_changes']

function getApplicationUploadDir(applicationId: string) {
  const uploadRoot = path.resolve(process.cwd(), 'public', 'uploads', 'host-applications')
  const applicationDir = path.resolve(uploadRoot, applicationId)

  if (!applicationDir.startsWith(`${uploadRoot}${path.sep}`)) {
    throw new Error('INVALID_UPLOAD_PATH')
  }

  return applicationDir
}

function getSafePublicUploadPath(photoUrl: string) {
  if (!photoUrl.startsWith('/uploads/host-applications/')) return null

  const uploadRoot = path.resolve(process.cwd(), 'public', 'uploads', 'host-applications')
  const photoPath = path.resolve(process.cwd(), 'public', photoUrl.slice(1))

  if (!photoPath.startsWith(`${uploadRoot}${path.sep}`)) return null

  return photoPath
}

export async function PATCH(request: NextRequest, context: HostApplicationRouteContext) {
  const admin = getRequestAdminUser(request)
  if (!admin) {
    return NextResponse.json({ error: 'Acces admin necesar.' }, { status: 403 })
  }

  const body = await request.json().catch(() => null)
  const status = body?.status
  const reason = typeof body?.reason === 'string' ? body.reason.trim() : ''

  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: 'Status invalid.' }, { status: 400 })
  }

  const { id } = await context.params
  const existingApplication = getHostApplication(id)

  if (!existingApplication) {
    return NextResponse.json({ error: 'Cererea nu exista.' }, { status: 404 })
  }

  if (existingApplication.status === 'rejected') {
    return NextResponse.json(
      { error: 'Cererea a fost respinsă definitiv și nu mai poate fi modificată.' },
      { status: 409 },
    )
  }

  if (existingApplication.status !== 'pending') {
    return NextResponse.json(
      { error: 'Doar cererile aflate în review pot fi actualizate.' },
      { status: 409 },
    )
  }

  if ((status === 'rejected' || status === 'needs_changes') && reason.length < 3) {
    return NextResponse.json({ error: 'Motivul respingerii este obligatoriu.' }, { status: 400 })
  }

  if (status === 'rejected') {
    createNotification({
      userId: existingApplication.user_id,
      type: 'host_application_rejected',
      title: 'Locul tău de refugiu a fost respins',
      message: `${existingApplication.place_name} a fost respins. Motiv: ${reason}`,
      relatedId: id,
    })
    const application = updateHostApplicationStatus(id, status, reason)
    await rm(getApplicationUploadDir(id), { recursive: true, force: true })

    for (const photoUrl of getHostApplicationPhotos(existingApplication)) {
      const photoPath = getSafePublicUploadPath(photoUrl)
      if (photoPath) await rm(photoPath, { force: true })
    }
    clearHostApplicationPhotos(id)

    return NextResponse.json({
      deletedFiles: true,
      application,
    })
  }

  if (status === 'needs_changes') {
    const application = updateHostApplicationStatus(id, status, reason)

    if (!application) {
      return NextResponse.json({ error: 'Cererea nu exista.' }, { status: 404 })
    }

    createNotification({
      userId: application.user_id,
      type: 'host_application_needs_changes',
      title: 'Locul tău de refugiu are nevoie de modificări',
      message: `${application.place_name} a fost respins temporar. De modificat: ${reason}`,
      relatedId: id,
    })

    return NextResponse.json({ application })
  }

  const application = updateHostApplicationStatus(id, status, null)

  if (!application) {
    return NextResponse.json({ error: 'Cererea nu exista.' }, { status: 404 })
  }

  if (status === 'approved') {
    createNotification({
      userId: application.user_id,
      type: 'host_application_approved',
      title: 'Locul tău de refugiu a fost aprobat',
      message: `${application.place_name} a fost aprobat și apare acum în lista de refugii.`,
      relatedId: id,
    })
  }

  return NextResponse.json({ application })
}
