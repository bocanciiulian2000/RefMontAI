import { NextResponse, type NextRequest } from 'next/server'
import { getUserBySessionToken, SESSION_COOKIE_NAME } from '@/lib/auth'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const user = getUserBySessionToken(request.cookies.get(SESSION_COOKIE_NAME)?.value)

  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 })
  }

  return NextResponse.json({ user })
}
