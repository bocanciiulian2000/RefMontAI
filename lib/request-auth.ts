import type { NextRequest } from 'next/server'
import { getUserBySessionToken, SESSION_COOKIE_NAME } from '@/lib/auth'

export function getRequestUser(request: NextRequest) {
  return getUserBySessionToken(request.cookies.get(SESSION_COOKIE_NAME)?.value)
}
