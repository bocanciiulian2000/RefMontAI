import { getDb } from '@/lib/db'
import { syncCompletedReservations } from '@/lib/user-data'

export interface AdminReservationSummary {
  id: string
  user_name: string
  user_email: string
  refuge_id: string
  arrival_date: string
  guests: number
  total_price: number
  status: string
  created_at: string
}

export function getAdminDashboardStats() {
  syncCompletedReservations()

  const reservationStats = getDb().prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN status <> 'cancelled' THEN total_price ELSE 0 END), 0) AS total_revenue,
      COALESCE(SUM(CASE WHEN status = 'pending' THEN total_price ELSE 0 END), 0) AS pending_revenue,
      COUNT(CASE WHEN status IN ('pending', 'confirmed') THEN 1 END) AS active_reservations,
      COUNT(CASE WHEN status = 'cancelled' THEN 1 END) AS cancelled_reservations
    FROM reservations
  `).get() as {
    total_revenue: number
    pending_revenue: number
    active_reservations: number
    cancelled_reservations: number
  }

  const hostStats = getDb().prepare(`
    SELECT
      COUNT(*) AS total_applications,
      COUNT(CASE WHEN status = 'pending' THEN 1 END) AS pending_applications,
      COUNT(CASE WHEN status = 'approved' THEN 1 END) AS approved_applications,
      COUNT(CASE WHEN status = 'rejected' THEN 1 END) AS rejected_applications
    FROM host_applications
  `).get() as {
    total_applications: number
    pending_applications: number
    approved_applications: number
    rejected_applications: number
  }

  return {
    ...reservationStats,
    ...hostStats,
  }
}

export function getRecentReservations(): AdminReservationSummary[] {
  syncCompletedReservations()

  return getDb().prepare(`
    SELECT
      reservations.id,
      reservations.refuge_id,
      reservations.arrival_date,
      reservations.guests,
      reservations.total_price,
      reservations.status,
      reservations.created_at,
      users.name AS user_name,
      users.email AS user_email
    FROM reservations
    JOIN users ON users.id = reservations.user_id
    ORDER BY reservations.created_at DESC
    LIMIT 8
  `).all() as AdminReservationSummary[]
}
