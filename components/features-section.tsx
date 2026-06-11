import { Mountain, Shield, MapPin, MessageCircle } from 'lucide-react'

const features = [
  {
    icon: Mountain,
    title: 'Peste 60 de refugii',
    description: 'Acces la cele mai importante refugii din Carpați, de la Făgăraș la Bucegi.',
  },
  {
    icon: Shield,
    title: 'Rezervare sigură',
    description: 'Platformă securizată cu confirmare și suport pentru planificarea turelor.',
  },
  {
    icon: MapPin,
    title: 'Informații detaliate',
    description: 'Hartă, trasee, altitudine, facilități și condiții meteo actualizate.',
  },
  {
    icon: MessageCircle,
    title: 'Asistent AI',
    description: 'Recomandări personalizate și informații meteo pentru excursia ta.',
  },
]

export function FeaturesSection() {
  return (
    <section className="bg-secondary py-8 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="mb-6 text-center lg:mb-12">
          <h2 className="mb-2 text-2xl font-bold text-foreground lg:mb-4 lg:text-4xl">
            De ce să alegi RefMontAI?
          </h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            Platformă completă pentru explorarea și rezervarea refugiilor din munții României.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-xl bg-card p-4 transition-all duration-300 hover:shadow-lg lg:p-6"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground lg:mb-4 lg:h-12 lg:w-12">
                <feature.icon className="h-5 w-5 lg:h-6 lg:w-6" />
              </div>
              <h3 className="mb-1 text-base font-semibold text-foreground lg:mb-2 lg:text-lg">
                {feature.title}
              </h3>
              <p className="text-xs leading-5 text-muted-foreground lg:text-sm">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
