import { Home, ShieldCheck, Sparkles } from 'lucide-react'
import { Footer } from '@/components/footer'
import { Header } from '@/components/header'
import { HostApplicationForm } from '@/components/host/host-application-form'
import { requireCurrentUser } from '@/lib/current-user'
import { amenityOptions, mountainRanges } from '@/lib/refuges-data'
import { getFirstName } from '@/lib/user-display'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export default async function BecomeHostPage() {
  const user = await requireCurrentUser('/devino-gazda')
  const displayName = getFirstName(user.name)

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 lg:px-8 lg:py-10">
        <div className="mb-6 max-w-3xl lg:mb-8">
          <p className="text-sm font-medium text-primary">Devino gazdă RefMontAI</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground lg:text-4xl">
            Salut, {displayName}. Adaugă locul tău de refugiu.
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground lg:text-base">
            Completează detaliile de bază, iar cererea ajunge în dashboard-ul de admin pentru review.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
          <section className="rounded-2xl border border-border bg-card p-4 shadow-sm lg:rounded-3xl lg:p-6">
            <HostApplicationForm mountainRanges={mountainRanges} amenityOptions={amenityOptions} />
          </section>

          <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <section className="rounded-2xl border border-border bg-card p-5 shadow-sm lg:rounded-3xl">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <Home className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">Date trimise către admin</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Locul tău rămâne în așteptare până când este verificat și aprobat din dashboard.
              </p>
            </section>

            <section className="rounded-2xl border border-border bg-card p-5 shadow-sm lg:rounded-3xl">
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-accent" />
                  <span className="text-foreground">Review manual pentru fiecare cerere</span>
                </div>
                <div className="flex items-center gap-3">
                  <Sparkles className="h-5 w-5 text-accent" />
                  <span className="text-foreground">Dacă este aprobat, locul apare în lista de refugii</span>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  )
}
