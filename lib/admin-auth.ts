import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'
import { getRequestUser } from '@/lib/request-auth'
import type { PublicUser } from '@/lib/auth'
import { requireCurrentUser } from '@/lib/current-user'

function getAdminEmails() {
  return (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
}

export function isAdminUser(user: PublicUser) {
  const adminEmails = getAdminEmails()
  return adminEmails.length === 0 || adminEmails.includes(user.email.toLowerCase())
}

export async function requireAdminUser(next = '/dashboard/admin') {
  const user = await requireCurrentUser(next)

  if (!isAdminUser(user)) {
    redirect('/dashboard')
  }

  return user
}

export function getRequestAdminUser(request: NextRequest) {
  const user = getRequestUser(request)

  if (!user || !isAdminUser(user)) {
    return null
  }

  return user
}
