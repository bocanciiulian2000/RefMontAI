import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getUserBySessionToken, SESSION_COOKIE_NAME } from '@/lib/auth'

export async function requireCurrentUser(next = '/dashboard') {
  const cookieStore = await cookies()
  const user = getUserBySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value)

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(next)}`)
  }

  return user
}
