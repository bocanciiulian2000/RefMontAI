# RefMontAI

RefMontAI is an AI-assisted mountain refuge discovery and trip-planning platform for Romania. The application lets users browse mountain refuges, filter them by practical criteria, save favorites, create one-day reservation requests, and ask an authenticated AI assistant for refuge and weather planning help.

The project is built as a Next.js application with a local SQLite database. It combines a static refuge catalog from the codebase with approved host submissions stored in the database.

## Main Features

- Public home page with search entry points, featured refuges, popular mountain destinations, and an AI assistant promotion.
- Refuge catalog page with search, pagination, mountain range filters, date field, capacity filter, access difficulty, price limit, and sorting.
- Refuge detail page with gallery images, description, amenities, altitude, capacity, reservation form, availability checks, and weather preview.
- Custom authentication with registration, login, logout, secure session cookies, and account settings.
- User dashboard for reservations, favorite refuges, submitted host applications, notifications, and account updates.
- Favorite refuges stored per authenticated user.
- Reservation flow with capacity validation against existing pending or confirmed reservations.
- "Become a host" flow where authenticated users submit a refuge-like place for manual admin review.
- Admin dashboard for recent reservations, host application review, approval, rejection, and revision requests.
- AI chat page for authenticated users, focused on mountain refuges, trip planning, safety, weather, and available locations.

## Screenshots

No production screenshots are committed yet. Add screenshots under `docs/screenshots/` using the suggested filenames below, then replace this table with image previews in the README.

| Screenshot | Suggested file | What to capture |
| --- | --- | --- |
| Home page | `docs/screenshots/home.png` | First viewport with hero image and search box. |
| Refuge catalog | `docs/screenshots/refuges.png` | `/refugii` with cards and the filter drawer or active filters visible. |
| Refuge detail | `docs/screenshots/refuge-detail.png` | A refuge page showing the image, details, booking area, and availability section. |
| AI assistant | `docs/screenshots/ai-assistant.png` | `/chat` after login, with a refuge/weather planning conversation. Do not include private API keys or personal data. |
| User dashboard | `docs/screenshots/user-dashboard.png` | `/dashboard` with example account data only. |
| Admin dashboard | `docs/screenshots/admin-dashboard.png` | `/dashboard/admin` with anonymized test data and no real user contact details. |
| Host application form | `docs/screenshots/become-host.png` | `/devino-gazda` with empty or sample form values. |

## Architecture Overview

RefMontAI uses the Next.js App Router. Pages live in `app/`, reusable UI lives in `components/`, and server-side business logic lives in `lib/`.

The main data flow is:

1. Static refuges are defined in `lib/refuges-data.ts`.
2. Approved host applications are read from SQLite and converted into refuge cards by `lib/approved-refuges.ts`.
3. Pages and API routes use `getAllRefuges()` or `getRefugeById()` to combine static and approved refuges.
4. Authenticated actions use the `refmontai_session` cookie and server-side session lookup.
5. Reservations, favorites, notifications, host applications, sessions, users, and AI rate limits are persisted in SQLite.
6. The AI assistant uses Vercel AI SDK tools to search the refuge catalog, check availability when a date is provided, list mountain ranges, and fetch mountain weather data.

## Technologies Used

- Next.js 16 with App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Radix UI primitives and shadcn-style UI components
- Lucide React icons
- Vercel AI SDK
- OpenAI provider via `@ai-sdk/openai`
- Open-Meteo API for weather forecasts
- SQLite through `better-sqlite3`
- bcryptjs for password hashing
- Zod for request validation
- Vercel Analytics in production

## Project Structure

```text
app/
  api/                     API routes for auth, refuges, reservations, favorites, host applications, notifications, chat, and account updates
  chat/                    Authenticated AI assistant page
  dashboard/               User and admin dashboards
  refugii/                 Refuge catalog and detail pages
  devino-gazda/            Host application page
components/                Shared UI, layout, auth, admin, host, reservation, and refuge components
hooks/                     Shared React hooks
lib/                       Server-side data access, auth, database, quota, notifications, refuge data, and utility logic
public/
  poze_mainpage/           Home page visual assets
  poze_refugii/            Static refuge images
styles/                    Additional global stylesheet
```

Runtime data is generated outside tracked source files:

- `data/refmontai.sqlite` stores local SQLite data.
- `public/uploads/host-applications/` stores uploaded host application images and JSON snapshots.

Both paths are ignored by git because they can contain local user data.

## Local Installation

Requirements:

- Node.js 24 was used during the latest verification.
- npm is the verified package manager for this repository.

Install and run:

```bash
npm install
cp .env.example .env.local
npm run dev
```

On Windows PowerShell:

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open the local URL printed by Next.js, usually `http://localhost:3000`.

Useful checks:

```bash
npm run lint
npm run typecheck
npm run build
```

## Environment Variables

Create `.env.local` from `.env.example`.

| Variable | Required | Description |
| --- | --- | --- |
| `OPENAI_API_KEY` | Required for AI chat | OpenAI API key used by the server-side AI route. Do not expose it in client code or commit it. |
| `ADMIN_EMAILS` | Required for admin access | Comma-separated list of user emails allowed to access `/dashboard/admin`. |
| `REFMONTAI_API_DAILY_LIMIT` | Optional | Default daily per-user API quota fallback. Defaults to `30` when not set. |
| `REFMONTAI_CHAT_DAILY_LIMIT` | Optional | Daily per-user AI chat quota. Overrides the generic API limit for the chat route. |

## Database Information

The database is created automatically at `data/refmontai.sqlite` when the server first needs it. The app enables SQLite WAL mode and foreign keys.

Tables created by `lib/db.ts`:

- `users`
- `sessions`
- `reservations`
- `favorites`
- `host_applications`
- `notifications`
- `api_usage_windows`

The app also creates indexes for common reservation, favorite, host application, and notification lookups.

This SQLite setup is suitable for local development, demos, and educational usage. For a production deployment with multiple server instances, the persistence layer should be moved to a managed database such as PostgreSQL and uploaded files should be moved to object storage.

## AI Functionality

The authenticated `/chat` page calls `app/api/chat/route.ts`, which uses the Vercel AI SDK with the OpenAI provider. The assistant is constrained by its system prompt to mountain refuges, Romanian mountain areas, route planning, weather, equipment, and safety.

Available AI tools:

- `getRefugeRecommendations`: filters known refuges by mountain range, text query, difficulty, minimum capacity, and date. When a date is provided, it checks real reservation availability from SQLite before returning results.
- `getWeather`: fetches forecast data from Open-Meteo for a known refuge or mountain range. If a location cannot be matched or the weather service does not return data, the route can return a clearly marked RefMontAI estimate.
- `getMountainRanges`: returns the mountain ranges available in the local refuge catalog.

The chat route requires login and applies a daily per-user quota using `api_usage_windows`.

## Security Considerations

- Real secrets must be stored only in `.env.local` or deployment environment settings.
- `.env.example` contains placeholders only.
- Passwords are hashed with bcrypt before storage.
- Session tokens are stored as SHA-256 hashes in SQLite and sent through an HTTP-only cookie.
- The session cookie is marked `secure` in production.
- Admin access is controlled by `ADMIN_EMAILS`; leaving it empty should not grant admin access.
- User uploads and local SQLite files are ignored by git to avoid committing private data.
- Host application uploads are validated by MIME type and size, but production deployments should add virus scanning, external object storage, and stricter media processing.
- The app sets several HTTP security headers in `next.config.mjs`, including CSP, frame protection, content-type protection, referrer policy, permissions policy, and HSTS in production.

## Future Improvements

- Add committed screenshots created from anonymized test data.
- Add automated unit or integration tests for authentication, reservation availability, and host application review.
- Move production data from SQLite to PostgreSQL or another managed database.
- Move uploaded files from `public/uploads` to object storage.
- Add email verification, password reset, and optional two-factor authentication.
- Add a real payment provider if the checkout flow needs to process payments.
- Add admin audit logs for review decisions.
- Add stronger upload processing, image resizing, and malware scanning.
- Improve weather handling with multiple providers or cached forecasts.
- Add CI to run lint, TypeScript checks, and production build on every pull request.
