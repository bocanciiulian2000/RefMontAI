import Image from 'next/image'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { SearchBox } from '@/components/search-box'
import { PopularDestinations } from '@/components/popular-destinations'
import { FeaturedRefuges } from '@/components/featured-refuges'
import { AIChatPromo } from '@/components/ai-chat-promo'

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-background py-6 lg:py-24">
        <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
          <div>
            <div className="grid grid-cols-[minmax(0,1fr)_120px] items-center gap-4 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-12">
              <div className="py-2 text-left lg:py-8">
                <h1 className="mb-3 text-2xl font-bold tracking-tight text-foreground md:mb-6 md:text-5xl lg:text-[3.4rem]">
                  <span className="block md:whitespace-nowrap">RefMontAI găsește refugiul</span>
                  <span className="block text-primary md:whitespace-nowrap">potrivit pentru tura ta</span>
                </h1>
                <p className="max-w-2xl text-sm leading-6 text-muted-foreground md:text-lg">
                  Caută refugii montane, compară zonele din Carpați și planifică-ți traseul cu recomandări clare despre acces, condiții și opțiuni de rezervare.
                </p>
              </div>

              <div className="relative mx-auto aspect-square w-full max-w-[120px] md:mx-0 md:max-w-[340px] md:justify-self-end lg:max-w-[460px]">
                <Image
                  src="/poze_mainpage/imghero.png"
                  alt="Peisaj montan pentru planificarea turelor cu RefMontAI"
                  fill
                  priority
                  sizes="(min-width: 1024px) 460px, (min-width: 768px) 340px, 120px"
                  className="object-contain"
                />
              </div>
            </div>

            {/* Search Box */}
            <div className="mt-5 max-w-6xl lg:mt-10">
              <SearchBox />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Refuges */}
      <FeaturedRefuges />

      {/* Popular Destinations */}
      <PopularDestinations />

      {/* AI Chat Promo */}
      <AIChatPromo />
      </main>

      <Footer />
    </div>
  )
}
