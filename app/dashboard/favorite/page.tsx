import Link from 'next/link'
import { Heart } from 'lucide-react'
import { AccountPageShell } from '@/components/account/account-page-shell'
import { Button } from '@/components/ui/button'
import { RefugeCard } from '@/components/refuge-card'
import { requireCurrentUser } from '@/lib/current-user'
import { getFavoritesForUser } from '@/lib/user-data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export default async function FavoritesPage() {
  const user = await requireCurrentUser('/dashboard/favorite')
  const favorites = getFavoritesForUser(user.id)

  return (
    <AccountPageShell
      user={user}
      title="Favorite"
      description="Refugiile salvate pentru turele pe care vrei să le compari mai târziu."
    >
      {favorites.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-3 lg:gap-6">
          {favorites.map((favorite) => (
            <RefugeCard key={favorite.refuge_id} refuge={favorite.refuge} />
          ))}
        </div>
      ) : (
        <section className="rounded-2xl border border-dashed border-border bg-card p-8 text-center shadow-sm lg:rounded-3xl lg:p-12">
          <Heart className="mx-auto mb-4 h-12 w-12 text-muted-foreground/40" />
          <h2 className="text-xl font-semibold text-foreground">Nu ai favorite salvate</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Apasă pe inima de pe cardurile refugiilor ca să le păstrezi aici.
          </p>
          <Button asChild className="mt-6 rounded-xl">
            <Link href="/refugii">Descoperă refugii</Link>
          </Button>
        </section>
      )}
    </AccountPageShell>
  )
}
