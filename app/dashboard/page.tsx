import Link from 'next/link'
import { CalendarCheck, Heart, Search, Settings, UserRound } from 'lucide-react'
import { AccountPageShell } from '@/components/account/account-page-shell'
import { Button } from '@/components/ui/button'
import { requireCurrentUser } from '@/lib/current-user'
import { getFavoritesForUser, getReservationsForUser } from '@/lib/user-data'
import { getFirstName } from '@/lib/user-display'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export default async function DashboardPage() {
  const user = await requireCurrentUser('/dashboard')
  const reservations = getReservationsForUser(user.id)
  const favorites = getFavoritesForUser(user.id)
  const displayName = getFirstName(user.name)

  return (
    <AccountPageShell
      user={user}
      title={`Salut, ${displayName}`}
      description="Ai un sumar rapid al contului tău, iar fiecare zonă importantă are acum pagina ei separată."
    >
      <div className="grid grid-cols-3 gap-3 md:gap-4">
        <Link
          href="/dashboard/rezervari"
          className="rounded-2xl border border-border bg-card p-4 shadow-sm transition-colors hover:bg-secondary/60 md:p-6"
        >
          <CalendarCheck className="mb-4 h-6 w-6 text-primary" />
          <p className="text-3xl font-bold text-foreground">{reservations.length}</p>
          <p className="mt-1 text-sm text-muted-foreground">cereri de rezervare</p>
        </Link>
        <Link
          href="/dashboard/favorite"
          className="rounded-2xl border border-border bg-card p-4 shadow-sm transition-colors hover:bg-secondary/60 md:p-6"
        >
          <Heart className="mb-4 h-6 w-6 text-primary" />
          <p className="text-3xl font-bold text-foreground">{favorites.length}</p>
          <p className="mt-1 text-sm text-muted-foreground">refugii salvate</p>
        </Link>
        <Link
          href="/dashboard/setari-cont"
          className="rounded-2xl border border-border bg-card p-4 shadow-sm transition-colors hover:bg-secondary/60 md:p-6"
        >
          <UserRound className="mb-4 h-6 w-6 text-primary" />
          <p className="truncate text-lg font-semibold text-foreground">{user.email}</p>
          <p className="mt-1 text-sm text-muted-foreground">datele contului</p>
        </Link>
      </div>

      <div className="mt-5 rounded-2xl border border-border bg-card p-4 shadow-sm lg:mt-8 lg:rounded-3xl lg:p-6">
        <div className="grid grid-cols-[1fr_auto] items-center gap-4 lg:gap-6">
          <div>
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
              <Search className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground">Planifică următoarea tură</h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Caută refugii după masiv, capacitate, facilități și disponibilitate pentru o singură zi de check-in.
            </p>
          </div>
          <Button asChild size="lg" className="rounded-xl">
            <Link href="/refugii">Caută refugii</Link>
          </Button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:mt-8 lg:gap-4">
        <Link
          href="/dashboard/setari-cont"
          className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 transition-colors hover:bg-secondary/60"
        >
          <Settings className="h-5 w-5 text-primary" />
          <div>
            <p className="font-semibold text-foreground">Setări cont</p>
            <p className="text-sm text-muted-foreground">Vezi datele contului și statusul profilului.</p>
          </div>
        </Link>
        <Link
          href="/chat"
          className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 transition-colors hover:bg-secondary/60"
        >
          <Search className="h-5 w-5 text-primary" />
          <div>
            <p className="font-semibold text-foreground">Asistent AI</p>
            <p className="text-sm text-muted-foreground">Cere recomandări pentru refugii și vreme montană.</p>
          </div>
        </Link>
      </div>
    </AccountPageShell>
  )
}
