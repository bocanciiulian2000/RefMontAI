import { Mail, UserRound } from 'lucide-react'
import { AccountPageShell } from '@/components/account/account-page-shell'
import { AccountSecurityForms } from '@/components/account/account-security-forms'
import { requireCurrentUser } from '@/lib/current-user'
import { getFirstName } from '@/lib/user-display'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export default async function AccountSettingsPage() {
  const user = await requireCurrentUser('/dashboard/setari-cont')
  const displayName = getFirstName(user.name)

  return (
    <AccountPageShell
      user={user}
      title="Setări cont"
      description="Datele tale de bază pentru folosirea rezervărilor, favoritelor și asistentului AI."
    >
      <div className="grid gap-4 md:grid-cols-[0.8fr_1.2fr] lg:gap-6">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm lg:rounded-3xl lg:p-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <UserRound className="h-8 w-8" />
          </div>
          <h2 className="mt-5 text-2xl font-bold text-foreground">{displayName}</h2>
          <p className="mt-1 break-words text-muted-foreground">{user.email}</p>
          <p className="mt-5 rounded-2xl bg-secondary p-4 text-sm leading-6 text-muted-foreground">
            Cont creat pentru rezervări de refugii, salvarea favoritelor și acces la asistentul RefMontAI.
          </p>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm lg:rounded-3xl lg:p-6">
          <h2 className="text-xl font-semibold text-foreground">Informații profil</h2>
          <div className="mt-5 space-y-3 md:mt-6 md:space-y-4">
            <div className="flex items-start gap-4 rounded-2xl border border-border bg-background p-4">
              <UserRound className="mt-1 h-5 w-5 text-primary" />
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">Nume afișat</p>
                <p className="break-words font-semibold text-foreground">{displayName}</p>
              </div>
            </div>
            <div className="flex items-start gap-4 rounded-2xl border border-border bg-background p-4">
              <Mail className="mt-1 h-5 w-5 text-primary" />
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="break-words font-semibold text-foreground">{user.email}</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="mt-4 lg:mt-6">
        <AccountSecurityForms currentEmail={user.email} />
      </div>
    </AccountPageShell>
  )
}
