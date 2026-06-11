import { createHash, randomBytes, randomUUID } from 'crypto'
import bcrypt from 'bcryptjs'
import { getDb, type DbUser } from '@/lib/db'

export const SESSION_COOKIE_NAME = 'refmontai_session'
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 30

export interface PublicUser {
  id: string
  name: string
  email: string
  createdAt: string
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

export function toPublicUser(user: DbUser): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.created_at,
  }
}

function hashSessionToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

function getDbUserById(userId: string) {
  return getDb().prepare('SELECT * FROM users WHERE id = ?').get(userId) as DbUser | undefined
}

export async function createUser(input: { name: string; email: string; password: string }) {
  const db = getDb()
  const email = normalizeEmail(input.email)
  const now = new Date().toISOString()

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
  if (existing) {
    throw new Error('EMAIL_EXISTS')
  }

  const passwordHash = await bcrypt.hash(input.password, 12)
  const user: DbUser = {
    id: randomUUID(),
    name: input.name.trim(),
    email,
    password_hash: passwordHash,
    created_at: now,
    updated_at: now,
  }

  db.prepare(`
    INSERT INTO users (id, name, email, password_hash, created_at, updated_at)
    VALUES (@id, @name, @email, @password_hash, @created_at, @updated_at)
  `).run(user)

  return toPublicUser(user)
}

export async function verifyUserCredentials(emailInput: string, password: string) {
  const db = getDb()
  const email = normalizeEmail(emailInput)
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as DbUser | undefined

  if (!user) return null

  const isValid = await bcrypt.compare(password, user.password_hash)
  if (!isValid) return null

  return toPublicUser(user)
}

export async function updateUserEmail(input: {
  userId: string
  email: string
  currentPassword: string
}) {
  const db = getDb()
  const user = getDbUserById(input.userId)
  if (!user) {
    throw new Error('USER_NOT_FOUND')
  }

  const isPasswordValid = await bcrypt.compare(input.currentPassword, user.password_hash)
  if (!isPasswordValid) {
    throw new Error('INVALID_PASSWORD')
  }

  const email = normalizeEmail(input.email)
  if (email === user.email) {
    return toPublicUser(user)
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ? AND id <> ?').get(email, input.userId)
  if (existing) {
    throw new Error('EMAIL_EXISTS')
  }

  const updatedAt = new Date().toISOString()

  db.prepare(`
    UPDATE users
    SET email = ?,
        updated_at = ?
    WHERE id = ?
  `).run(email, updatedAt, input.userId)

  const updatedUser = getDbUserById(input.userId)
  if (!updatedUser) {
    throw new Error('USER_NOT_FOUND')
  }

  return toPublicUser(updatedUser)
}

export async function updateUserPassword(input: {
  userId: string
  currentPassword: string
  newPassword: string
}) {
  const db = getDb()
  const user = getDbUserById(input.userId)
  if (!user) {
    throw new Error('USER_NOT_FOUND')
  }

  const isPasswordValid = await bcrypt.compare(input.currentPassword, user.password_hash)
  if (!isPasswordValid) {
    throw new Error('INVALID_PASSWORD')
  }

  const passwordHash = await bcrypt.hash(input.newPassword, 12)
  const updatedAt = new Date().toISOString()

  db.prepare(`
    UPDATE users
    SET password_hash = ?,
        updated_at = ?
    WHERE id = ?
  `).run(passwordHash, updatedAt, input.userId)

  return toPublicUser({ ...user, password_hash: passwordHash, updated_at: updatedAt })
}

export function createSession(userId: string) {
  const token = randomBytes(32).toString('base64url')
  const tokenHash = hashSessionToken(token)
  const createdAt = new Date()
  const expiresAt = new Date(createdAt.getTime() + SESSION_DURATION_MS)

  getDb().prepare(`
    INSERT INTO sessions (token_hash, user_id, expires_at, created_at)
    VALUES (?, ?, ?, ?)
  `).run(tokenHash, userId, expiresAt.toISOString(), createdAt.toISOString())

  return { token, expiresAt }
}

export function getUserBySessionToken(token?: string) {
  if (!token) return null

  const user = getDb().prepare(`
    SELECT users.*
    FROM sessions
    JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ?
      AND sessions.expires_at > ?
  `).get(hashSessionToken(token), new Date().toISOString()) as DbUser | undefined

  return user ? toPublicUser(user) : null
}

export function deleteSessionToken(token?: string) {
  if (!token) return

  getDb().prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashSessionToken(token))
}

export function sessionCookieOptions(expiresAt: Date) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  }
}

export const clearSessionCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 0,
}
