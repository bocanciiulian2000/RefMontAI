import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { updateUserEmail, updateUserPassword } from '@/lib/auth'
import { getRequestUser } from '@/lib/request-auth'

export const runtime = 'nodejs'

const emailUpdateSchema = z.object({
  type: z.literal('email'),
  email: z.string().email('Email invalid.'),
  currentPassword: z.string().min(1, 'Parola curentă este obligatorie.'),
})

const passwordUpdateSchema = z.object({
  type: z.literal('password'),
  currentPassword: z.string().min(1, 'Parola curentă este obligatorie.'),
  newPassword: z.string().min(8, 'Parola nouă trebuie să aibă minim 8 caractere.'),
  confirmPassword: z.string().min(1, 'Confirmarea parolei este obligatorie.'),
})

const accountUpdateSchema = z.union([
  emailUpdateSchema,
  passwordUpdateSchema,
]).superRefine((data, context) => {
  if (data.type === 'password' && data.newPassword !== data.confirmPassword) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Parolele noi nu coincid.',
      path: ['confirmPassword'],
    })
  }
})

export async function PATCH(request: NextRequest) {
  const user = getRequestUser(request)
  if (!user) {
    return NextResponse.json({ error: 'Autentificare necesara.' }, { status: 401 })
  }

  const parsed = accountUpdateSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Date invalide.' },
      { status: 400 },
    )
  }

  try {
    if (parsed.data.type === 'email') {
      const updatedUser = await updateUserEmail({
        userId: user.id,
        email: parsed.data.email,
        currentPassword: parsed.data.currentPassword,
      })

      return NextResponse.json({ user: updatedUser })
    }

    const updatedUser = await updateUserPassword({
      userId: user.id,
      currentPassword: parsed.data.currentPassword,
      newPassword: parsed.data.newPassword,
    })

    return NextResponse.json({ user: updatedUser })
  } catch (error) {
    if (error instanceof Error && error.message === 'INVALID_PASSWORD') {
      return NextResponse.json({ error: 'Parola curentă este incorectă.' }, { status: 401 })
    }

    if (error instanceof Error && error.message === 'EMAIL_EXISTS') {
      return NextResponse.json({ error: 'Există deja un cont cu acest email.' }, { status: 409 })
    }

    return NextResponse.json({ error: 'Nu am putut actualiza contul.' }, { status: 500 })
  }
}
