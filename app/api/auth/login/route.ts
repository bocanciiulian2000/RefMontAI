import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { createSession, sessionCookieOptions, SESSION_COOKIE_NAME, verifyUserCredentials } from '@/lib/auth'

export const runtime = 'nodejs'

const loginSchema = z.object({
  email: z.string().email('Email invalid.'),
  password: z.string().min(1, 'Parola este obligatorie.'),
})

export async function POST(request: NextRequest) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null))

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Date invalide.' },
      { status: 400 }
    )
  }

  const user = await verifyUserCredentials(parsed.data.email, parsed.data.password)
  if (!user) {
    return NextResponse.json({ error: 'Email sau parola incorecta.' }, { status: 401 })
  }

  const session = createSession(user.id)
  const response = NextResponse.json({ user })
  response.cookies.set(SESSION_COOKIE_NAME, session.token, sessionCookieOptions(session.expiresAt))
  return response
}
