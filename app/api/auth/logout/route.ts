import { NextResponse, type NextRequest } from 'next/server'
import { clearSessionCookieOptions, deleteSessionToken, SESSION_COOKIE_NAME } from '@/lib/auth'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value
  deleteSessionToken(token)

  const response = NextResponse.json({ ok: true })
  response.cookies.set(SESSION_COOKIE_NAME, '', clearSessionCookieOptions)
  return response
}
