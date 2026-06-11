import { NextResponse, type NextRequest } from 'next/server'
import {
  getNotificationsForUser,
  getUnreadNotificationCount,
  markNotificationsRead,
} from '@/lib/notifications'
import { getRequestUser } from '@/lib/request-auth'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const user = getRequestUser(request)
  if (!user) {
    return NextResponse.json({ error: 'Autentificare necesara.' }, { status: 401 })
  }

  return NextResponse.json({
    notifications: getNotificationsForUser(user.id),
    unreadCount: getUnreadNotificationCount(user.id),
  })
}

export async function PATCH(request: NextRequest) {
  const user = getRequestUser(request)
  if (!user) {
    return NextResponse.json({ error: 'Autentificare necesara.' }, { status: 401 })
  }

  markNotificationsRead(user.id)

  return NextResponse.json({
    notifications: getNotificationsForUser(user.id),
    unreadCount: 0,
  })
}
