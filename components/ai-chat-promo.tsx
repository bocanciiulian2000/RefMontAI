import Link from 'next/link'
import { ArrowRight, CloudSun, MapPinned, MessageCircle, Route, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function AIChatPromo() {
  const reasons = [
    {
      icon: MapPinned,
      title: 'Recomandări potrivite pentru zona aleasă',
      description:
        'RefMontAI compară refugiile disponibile din masivul montan și îți propune variante realiste pentru tura ta.',
    },
    {
      icon: CloudSun,
      title: 'Vreme verificată înainte de plecare',
      description:
        'Asistentul ține cont de dată, locație și prognoză, ca să știi din timp la ce condiții să te aștepți.',
    },
    {
      icon: Route,
      title: 'Planificare mai clară a traseului',
      description:
        'Afli rapid ce opțiuni ai pentru bivuac, acces, apă în apropiere și nivelul de confort al fiecărui refugiu.',
    },
    {
      icon: ShieldCheck,
      title: 'Decizii mai sigure pe munte',
      description:
        'Primești răspunsuri orientate spre ture montane, cu atenționări utile despre adăposturi, sezon și siguranță.',
    },
  ]

  return (
    <section className="bg-background py-8 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start lg:gap-12">
          <div className="max-w-xl">
            <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground md:text-3xl lg:mb-5 lg:text-5xl">
              De ce să-ți planifici următoarea aventură cu RefMontAI?
            </h2>

            <p className="mb-5 text-sm leading-6 text-muted-foreground md:text-lg md:leading-8 lg:mb-8">
              RefMontAI te ajută să alegi refugiul potrivit înainte să ajungi pe traseu. Spui zona,
              perioada și preferințele tale, iar asistentul îți răspunde cu recomandări utile pentru
              munte, nu cu informații generice.
            </p>

            <div className="mb-4 grid gap-3 sm:grid-cols-2 md:gap-4 lg:mb-8">
              {reasons.map((reason) => {
                const Icon = reason.icon

                return (
                  <article key={reason.title} className="rounded-lg border border-border bg-card p-4 shadow-sm md:p-5">
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-secondary md:mb-4 md:h-10 md:w-10">
                      <Icon className="h-4 w-4 text-primary md:h-5 md:w-5" />
                    </div>
                    <h3 className="mb-2 text-base font-semibold leading-6 text-foreground">{reason.title}</h3>
                    <p className="text-sm leading-6 text-muted-foreground">{reason.description}</p>
                  </article>
                )
              })}
            </div>

          </div>

          <div className="rounded-lg border border-border bg-card p-4 shadow-sm lg:p-6">
            <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-4 md:mb-5">
              <div className="flex items-center gap-2 md:gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary md:h-10 md:w-10">
                  <MessageCircle className="h-4 w-4 text-primary-foreground md:h-5 md:w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground md:text-base">Asistent RefMontAI</p>
                  <p className="text-xs text-muted-foreground">Exemplu de recomandare pentru o tură reală</p>
                </div>
              </div>
              <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground md:px-3 md:py-1 md:text-xs">
                demo
              </span>
            </div>

            <div className="space-y-3 md:space-y-4">
              <div className="flex justify-end">
                <div className="max-w-[86%] rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-sm leading-6 text-primary-foreground md:max-w-[82%]">
                  Vreau să merg în Munții Făgărașului pe 15 iulie. Caut un refugiu unde pot înnopta în
                  siguranță.
                </div>
              </div>

              <div className="flex justify-start">
                <div className="max-w-[88%] rounded-2xl rounded-bl-sm border border-border bg-background px-4 py-3 text-sm leading-6 text-foreground md:max-w-[86%]">
                  Pentru data aleasă, aș lua în calcul Refugiul Călțun sau Refugiul Scara, în funcție de
                  traseul tău. Ambele sunt variante de bivuac, deci ai nevoie de sac de dormit și izopren.
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-secondary p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Vreme</p>
                  <p className="mt-2 text-sm font-semibold text-foreground">12-18°C, vânt moderat</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Verifică prognoza în ziua plecării și pregătește strat impermeabil.
                  </p>
                </div>
                <div className="rounded-lg bg-secondary p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Refugiu</p>
                  <p className="mt-2 text-sm font-semibold text-foreground">Bivuac, fără servicii</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Nu te baza pe rezervare, restaurant sau lenjerie. Ia apă și frontală.
                  </p>
                </div>
              </div>

              <div className="flex justify-start">
                <div className="max-w-[88%] rounded-2xl rounded-bl-sm border border-border bg-background px-4 py-3 text-sm leading-6 text-foreground md:max-w-[86%]">
                  Îți recomand să verifici starea refugiului la Salvamont înainte de plecare și să ai o
                  variantă de retragere dacă vremea se schimbă.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-center lg:mt-10">
          <Link href="/chat">
            <Button size="lg" className="h-11 gap-2 px-5 text-sm md:h-14 md:gap-3 md:px-10 md:text-base">
              Întreabă asistentul AI
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}
