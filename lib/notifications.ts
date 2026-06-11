import { randomUUID } from 'crypto'
import { getDb, type DbNotification } from '@/lib/db'

export function createNotification(input: {
  userId: string
  type: string
  title: string
  message: string
  relatedId?: string | null
}) {
  const notification: DbNotification = {
    id: randomUUID(),
    user_id: input.userId,
    type: input.type,
    title: input.title,
    message: input.message,
    related_id: input.relatedId || null,
    read_at: null,
    created_at: new Date().toISOString(),
  }

  getDb().prepare(`
    INSERT INTO notifications (
      id, user_id, type, title, message, related_id, read_at, created_at
    )
    VALUES (
      @id, @user_id, @type, @title, @message, @related_id, @read_at, @created_at
    )
  `).run(notification)

  return notification
}

export function getNotificationsForUser(userId: string) {
  return getDb().prepare(`
    SELECT *
    FROM notifications
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT 20
  `).all(userId) as DbNotification[]
}

export function getUnreadNotificationCount(userId: string) {
  const row = getDb().prepare(`
    SELECT COUNT(*) AS count
    FROM notifications
    WHERE user_id = ?
      AND read_at IS NULL
  `).get(userId) as { count: number }

  return row.count
}

export function markNotificationsRead(userId: string) {
  const now = new Date().toISOString()

  getDb().prepare(`
    UPDATE notifications
    SET read_at = ?
    WHERE user_id = ?
      AND read_at IS NULL
  `).run(now, userId)
}
