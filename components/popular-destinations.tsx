import Image from 'next/image'
import Link from 'next/link'
import { getRefugesByMountain, mountainRangeToSlug } from '@/lib/refuges-data'

const popularMountains = [
  {
    name: 'Munții Făgărașului',
    image: '/poze_mainpage/muntii-fagaras.png',
    className: 'lg:col-span-6',
  },
  {
    name: 'Munții Bucegi',
    image: '/poze_mainpage/muntii-bucegi.png',
    className: 'lg:col-span-6',
  },
  {
    name: 'Munții Retezat',
    image: '/poze_mainpage/muntii-retezat.png',
    className: 'lg:col-span-4',
  },
  {
    name: 'Munții Piatra Craiului',
    image: '/poze_mainpage/muntii-piatracraiului.png',
    className: 'lg:col-span-4',
  },
  {
    name: 'Munții Rodnei',
    image: '/poze_mainpage/muntii-rodnei.png',
    className: 'lg:col-span-4',
  },
]

export function PopularDestinations() {
  return (
    <section className="py-8 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="mb-5 lg:mb-8">
          <h2 className="text-2xl font-bold text-foreground lg:text-4xl">
            Destinații în trending
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-12">
          {popularMountains.map((mountain) => (
            <Link
              key={mountain.name}
              href={`/refugii?mountain=${encodeURIComponent(mountain.name)}`}
              className={`group relative min-h-[140px] overflow-hidden rounded-lg border border-border bg-muted transition-transform duration-300 hover:-translate-y-1 md:min-h-[260px] ${mountain.className}`}
            >
              <Image
                src={mountain.image}
                alt={mountain.name}
                fill
                sizes="(min-width: 1024px) 50vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-foreground/70 via-foreground/20 to-foreground/10" />
              <div className="relative z-10 flex h-full min-h-[140px] flex-col justify-between p-3 md:min-h-[260px] md:p-5">
                <div className="flex flex-wrap items-center gap-2 md:gap-3">
                  <h3 className="text-base font-bold text-white drop-shadow-sm md:text-2xl">
                    {mountain.name}
                  </h3>
                  <span className="rounded-sm bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground md:py-1 md:text-xs">
                    {getRefugesByMountain(mountainRangeToSlug(mountain.name)).length} refugii
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
