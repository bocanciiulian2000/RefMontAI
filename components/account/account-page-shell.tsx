import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { LogoutButton } from '@/components/auth/logout-button'
import type { PublicUser } from '@/lib/auth'
import { getFirstName } from '@/lib/user-display'

interface AccountPageShellProps {
  user: PublicUser
  title: string
  description: string
  children: React.ReactNode
}

export function AccountPageShell({
  user,
  title,
  description,
  children,
}: AccountPageShellProps) {
  const displayName = getFirstName(user.name)

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-5 lg:px-8 lg:py-8">
          <div className="mb-5 flex flex-row items-center justify-between gap-3 lg:mb-8">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Cont RefMontAI</p>
              <h1 className="mt-1 text-2xl font-bold text-foreground lg:mt-2 lg:text-4xl">
                {title}
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground lg:mt-2 lg:text-base">{description}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2 md:gap-3">
              <div className="hidden rounded-full border border-border bg-card px-4 py-2 text-sm text-muted-foreground md:block">
                {displayName}
              </div>
              <LogoutButton />
            </div>
          </div>

          {children}
        </section>
      </main>
      <Footer />
    </div>
  )
}
