import Link from 'next/link'
import { ArrowRight, Brain, Mountain, Route, ShieldCheck, Sprout } from 'lucide-react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'

const reasons = [
  {
    icon: Brain,
    title: 'Planificare asistată de AI',
    description:
      'RefMontAI ajută turiștii să compare refugii, zone montane, capacități și condiții meteo fără să caute informația în zece locuri diferite.',
  },
  {
    icon: ShieldCheck,
    title: 'Decizii mai responsabile',
    description:
      'Un traseu bun începe cu date clare: acces, apă, capacitate, limitări și recomandări de siguranță înainte de plecare.',
  },
  {
    icon: Sprout,
    title: 'Mai multă infrastructură montană',
    description:
      'Prin creșterea cererii organizate pentru refugii, vrem să deschidem oportunitatea pentru mai multe adăposturi create și întreținute pe munte.',
  },
]

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1">
        <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-10 lg:px-8 lg:py-20">
          <div className="min-w-0">
            <p className="text-sm font-medium text-muted-foreground">Despre RefMontAI</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:mt-3 lg:text-6xl">
              Construim o punte între oameni, refugii și munte.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg md:leading-8 lg:mt-6">
              RefMontAI este o platformă powered by AI pentru cei care vor să își planifice turele montane mai simplu, mai informat și mai sigur. Încercăm să rezolvăm problema informațiilor împrăștiate despre refugii: capacitate, acces, dotări, apă, vreme și opțiuni reale de rezervare.
            </p>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
              Pe termen lung, vrem ca mai mulți oameni să ajungă responsabil pe munte, iar cererea organizată să încurajeze apariția și întreținerea mai multor locuri de refugiu în masivele din România.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:mt-8">
              <Button asChild size="lg" className="h-11 rounded-xl px-4 text-sm md:px-6">
                <Link href="/refugii">
                  Explorează refugii
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-11 rounded-xl px-4 text-sm md:px-6">
                <Link href="/chat">Întreabă asistentul AI</Link>
              </Button>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xl shadow-foreground/5 lg:rounded-3xl lg:p-6">
            <div className="rounded-2xl bg-secondary p-5">
              <Mountain className="h-10 w-10 text-primary" />
              <h2 className="mt-4 text-2xl font-bold text-foreground lg:mt-5">Problema pe care o atacăm</h2>
              <p className="mt-3 text-base leading-7 text-muted-foreground">
                Refugiile montane sunt esențiale, dar informațiile despre ele sunt adesea greu de verificat, neactualizate sau imposibil de comparat rapid.
              </p>
            </div>
            <div className="mt-4 rounded-2xl border border-border bg-background p-5">
              <Route className="h-8 w-8 text-accent" />
              <h3 className="mt-4 font-semibold text-foreground">Ce vrem să devină RefMontAI</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Un loc central pentru planificarea turelor, rezervări simple, recomandări AI și vizibilitate mai bună pentru infrastructura montană.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-10 lg:px-8 lg:pb-24">
          <div className="grid gap-4 md:grid-cols-3 lg:gap-5">
            {reasons.map((reason) => {
              const Icon = reason.icon

              return (
                <article key={reason.title} className="rounded-2xl border border-border bg-card p-5 shadow-sm lg:rounded-3xl lg:p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <h2 className="mt-4 text-xl font-semibold text-foreground lg:mt-5">{reason.title}</h2>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{reason.description}</p>
                </article>
              )
            })}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
