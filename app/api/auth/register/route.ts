import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { createSession, createUser, sessionCookieOptions, SESSION_COOKIE_NAME } from '@/lib/auth'

export const runtime = 'nodejs'

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Numele trebuie sa aiba minim 2 caractere.'),
  email: z.string().email('Email invalid.'),
  password: z.string().min(8, 'Parola trebuie sa aiba minim 8 caractere.'),
})

export async function POST(request: NextRequest) {
  const parsed = registerSchema.safeParse(await request.json().catch(() => null))

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Date invalide.' },
      { status: 400 }
    )
  }

  try {
    const user = await createUser(parsed.data)
    const session = createSession(user.id)
    const response = NextResponse.json({ user })
    response.cookies.set(SESSION_COOKIE_NAME, session.token, sessionCookieOptions(session.expiresAt))
    return response
  } catch (error) {
    if (error instanceof Error && error.message === 'EMAIL_EXISTS') {
      return NextResponse.json({ error: 'Exista deja un cont cu acest email.' }, { status: 409 })
    }

    return NextResponse.json({ error: 'Nu am putut crea contul.' }, { status: 500 })
  }
}
