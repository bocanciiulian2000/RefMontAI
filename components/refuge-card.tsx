import Link from 'next/link'
import Image from 'next/image'
import { MapPin, Star, Users, ArrowUpRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Refuge } from '@/lib/refuges-data'
import { FavoriteButton } from '@/components/favorite-button'

interface RefugeCardProps {
  refuge: Refuge
  className?: string
}

export function RefugeCard({ refuge, className }: RefugeCardProps) {
  return (
    <div className={cn(
      "group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg",
      className
    )}>
      {/* Image */}
      <div className="relative aspect-[5/3] overflow-hidden bg-muted md:aspect-[4/3]">
        <Image
          src={refuge.image}
          alt={refuge.name}
          fill
          sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <FavoriteButton refugeId={refuge.id} />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-transparent to-transparent" />

        {/* Altitude Badge */}
        <div className="absolute bottom-2 left-2 md:bottom-3 md:left-3">
          <span className="rounded-full bg-card/90 px-2 py-0.5 text-[10px] font-medium text-foreground backdrop-blur-sm md:px-2.5 md:py-1 md:text-xs">
            {refuge.altitude}m altitudine
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-3 md:p-4">
        {/* Location */}
        <div className="mb-1 flex min-h-4 items-center gap-1 text-[11px] text-muted-foreground md:mb-2 md:text-xs">
          <MapPin className="h-3 w-3" />
          {refuge.mountainRange}
        </div>

        {/* Name */}
        <h3 className="mb-1 line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-foreground transition-colors group-hover:text-primary md:mb-2 md:min-h-14 md:text-lg md:leading-7">
          {refuge.name}
        </h3>

        {/* Rating & Capacity */}
        <div className="mb-2 flex min-h-5 flex-wrap items-center gap-x-3 gap-y-1 text-xs md:mb-3 md:gap-4 md:text-sm">
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-accent text-accent" />
            <span className="font-medium text-foreground">{refuge.rating}</span>
            <span className="text-muted-foreground">({refuge.reviewCount})</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>{refuge.capacity} locuri</span>
          </div>
        </div>

        {/* Amenities */}
        <div className="mb-3 flex min-h-8 flex-wrap content-start gap-1 md:mb-4 md:min-h-12">
          {refuge.amenities.slice(0, 3).map((amenity) => (
            <span
              key={amenity}
              className="rounded-full bg-secondary px-1.5 py-0.5 text-[10px] text-secondary-foreground md:px-2 md:text-xs"
            >
              {amenity}
            </span>
          ))}
          {refuge.amenities.length > 3 && (
            <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[10px] text-secondary-foreground md:px-2 md:text-xs">
              +{refuge.amenities.length - 3}
            </span>
          )}
        </div>

        {/* Price & CTA */}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3 md:pt-4">
          <div>
            <span className="text-sm font-bold text-foreground md:text-lg">{refuge.pricePerNight} RON</span>
            <span className="text-xs text-muted-foreground md:text-sm"> / zi</span>
          </div>
          <Link href={`/refugii/${refuge.id}`}>
            <Button size="sm" variant="outline" className="h-8 gap-1 px-2 text-xs group-hover:bg-primary group-hover:text-primary-foreground md:px-3 md:text-sm">
              Detalii
              <ArrowUpRight className="h-3 w-3" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
