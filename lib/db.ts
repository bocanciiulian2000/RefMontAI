import Database from 'better-sqlite3'
import { existsSync, mkdirSync } from 'fs'
import path from 'path'

const dataDir = path.join(process.cwd(), 'data')
const dbPath = path.join(dataDir, 'refmontai.sqlite')

let db: Database.Database | null = null

function ensureDatabase() {
  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true })
  }

  const database = new Database(dbPath)
  database.pragma('journal_mode = WAL')
  database.pragma('foreign_keys = ON')

  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reservations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      refuge_id TEXT NOT NULL,
      arrival_date TEXT NOT NULL,
      nights INTEGER NOT NULL,
      guests INTEGER NOT NULL,
      total_price INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS favorites (
      user_id TEXT NOT NULL,
      refuge_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, refuge_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS host_applications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      place_name TEXT NOT NULL,
      mountain_range TEXT NOT NULL,
      capacity INTEGER NOT NULL,
      description TEXT,
      price_per_night INTEGER,
      amenities TEXT NOT NULL,
      phone TEXT NOT NULL,
      photo_url TEXT NOT NULL,
      photo_urls TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      review_reason TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      reviewed_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      related_id TEXT,
      read_at TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS api_usage_windows (
      user_id TEXT NOT NULL,
      api_key_hash TEXT NOT NULL,
      route TEXT NOT NULL,
      window_start TEXT NOT NULL,
      request_count INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, api_key_hash, route, window_start),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `)

  ensureColumn(database, 'reservations', 'updated_at', 'TEXT')
  ensureColumn(database, 'reservations', 'cancelled_at', 'TEXT')
  ensureColumn(database, 'host_applications', 'description', 'TEXT')
  ensureColumn(database, 'host_applications', 'price_per_night', 'INTEGER')
  ensureColumn(database, 'host_applications', 'photo_urls', 'TEXT')
  ensureColumn(database, 'host_applications', 'review_reason', 'TEXT')

  database.prepare(`
    UPDATE reservations
    SET updated_at = created_at
    WHERE updated_at IS NULL
  `).run()

  const applicationPhotoRows = database.prepare(`
    SELECT id, photo_url
    FROM host_applications
    WHERE photo_urls IS NULL
      AND photo_url IS NOT NULL
  `).all() as Array<{ id: string; photo_url: string }>
  const updateApplicationPhotos = database.prepare(`
    UPDATE host_applications
    SET photo_urls = ?
    WHERE id = ?
  `)

  for (const row of applicationPhotoRows) {
    updateApplicationPhotos.run(JSON.stringify([row.photo_url]), row.id)
  }

  database.exec(`
    CREATE INDEX IF NOT EXISTS reservations_user_created_idx
      ON reservations(user_id, created_at DESC);

    CREATE INDEX IF NOT EXISTS reservations_availability_idx
      ON reservations(refuge_id, arrival_date, status);

    CREATE INDEX IF NOT EXISTS favorites_user_created_idx
      ON favorites(user_id, created_at DESC);

    CREATE INDEX IF NOT EXISTS host_applications_status_created_idx
      ON host_applications(status, created_at DESC);

    CREATE INDEX IF NOT EXISTS host_applications_user_created_idx
      ON host_applications(user_id, created_at DESC);

    CREATE INDEX IF NOT EXISTS notifications_user_created_idx
      ON notifications(user_id, created_at DESC);
  `)

  return database
}

function ensureColumn(
  database: Database.Database,
  table: string,
  column: string,
  definition: string,
) {
  const columns = database.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>

  if (!columns.some((existingColumn) => existingColumn.name === column)) {
    database.prepare(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`).run()
  }
}

export function getDb() {
  if (!db) {
    db = ensureDatabase()
  }

  return db
}

export interface DbUser {
  id: string
  name: string
  email: string
  password_hash: string
  created_at: string
  updated_at: string
}

export interface DbReservation {
  id: string
  user_id: string
  refuge_id: string
  arrival_date: string
  nights: number
  guests: number
  total_price: number
  status: string
  created_at: string
  updated_at: string
  cancelled_at: string | null
}

export interface DbFavorite {
  user_id: string
  refuge_id: string
  created_at: string
}

export interface DbHostApplication {
  id: string
  user_id: string
  place_name: string
  mountain_range: string
  capacity: number
  description: string | null
  price_per_night: number | null
  amenities: string
  phone: string
  photo_url: string
  photo_urls: string | null
  status: string
  review_reason: string | null
  created_at: string
  updated_at: string
  reviewed_at: string | null
}

export interface DbNotification {
  id: string
  user_id: string
  type: string
  title: string
  message: string
  related_id: string | null
  read_at: string | null
  created_at: string
}
