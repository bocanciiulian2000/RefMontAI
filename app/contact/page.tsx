import Link from 'next/link'
import { Mail, MapPin, MessageSquare, Phone, ShieldAlert } from 'lucide-react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'

const contactCards = [
  {
    icon: Mail,
    title: 'Contact general',
    detail: 'contact@refmontai.ro',
    href: 'mailto:contact@refmontai.ro',
    description: 'Pentru întrebări despre platformă, conturi și informații afișate pe site.',
  },
  {
    icon: MessageSquare,
    title: 'Inquiries și colaborări',
    detail: 'inquiries@refmontai.ro',
    href: 'mailto:inquiries@refmontai.ro',
    description: 'Pentru parteneriate, propuneri de refugii noi sau actualizări despre infrastructură montană.',
  },
  {
    icon: Phone,
    title: 'Suport rezervări',
    detail: '+40 371 000 418',
    href: 'tel:+40371000418',
    description: 'Pentru cereri de rezervare, clarificări și suport legat de cont.',
  },
]

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-20">
          <div className="grid gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-end lg:gap-10">
            <div className="min-w-0">
              <p className="text-sm font-medium text-muted-foreground">Contact</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:mt-3 lg:text-6xl">
                Hai să vorbim despre RefMontAI.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg md:leading-8 lg:mt-6">
                Pentru întrebări, parteneriate, inquiries sau actualizări despre refugii, folosește una dintre adresele de mai jos. Pentru urgențe montane reale, contactează 112 sau Salvamont.
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-xl shadow-foreground/5 lg:rounded-3xl lg:p-6">
              <div className="flex items-start gap-4 rounded-2xl bg-secondary p-5">
                <ShieldAlert className="mt-1 h-6 w-6 text-primary" />
                <div>
                  <h2 className="font-semibold text-foreground">Urgențe montane</h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    RefMontAI nu înlocuiește serviciile de urgență. În situații critice sună la 112 sau contactează Salvamont.
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-start gap-4 rounded-2xl border border-border bg-background p-5">
                <MapPin className="mt-1 h-6 w-6 text-accent" />
                <div>
                  <h2 className="font-semibold text-foreground">Arie de interes</h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Refugii montane, trasee, zone de campare și infrastructură outdoor din România.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3 lg:mt-12 lg:gap-5">
            {contactCards.map((card) => {
              const Icon = card.icon

              return (
                <article key={card.title} className="rounded-2xl border border-border bg-card p-5 shadow-sm lg:rounded-3xl lg:p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <h2 className="mt-4 text-xl font-semibold text-foreground lg:mt-5">{card.title}</h2>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{card.description}</p>
                  <Button asChild variant="outline" className="mt-5 w-full rounded-xl text-sm lg:mt-6">
                    <Link href={card.href}>{card.detail}</Link>
                  </Button>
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
