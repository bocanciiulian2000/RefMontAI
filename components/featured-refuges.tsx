'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { RefugeCard } from '@/components/refuge-card'
import { refuges } from '@/lib/refuges-data'

export function FeaturedRefuges() {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  // Get top-rated refuges
  const featuredRefuges = [...refuges]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 6)

  const updateScrollState = () => {
    const container = scrollContainerRef.current
    if (!container) return

    const maxScrollLeft = container.scrollWidth - container.clientWidth
    setCanScrollLeft(container.scrollLeft > 8)
    setCanScrollRight(maxScrollLeft > 4 && container.scrollLeft < maxScrollLeft - 4)
  }

  const scrollRefuges = (direction: 'left' | 'right') => {
    const container = scrollContainerRef.current
    if (!container) return

    const cards = Array.from(container.children) as HTMLElement[]
    if (!cards.length) return

    const currentScroll = container.scrollLeft
    const maxScrollLeft = container.scrollWidth - container.clientWidth
    const positions = cards.map((card) => card.offsetLeft)

    const targetPosition = direction === 'right'
      ? positions.find((position) => position > currentScroll + 8) ?? maxScrollLeft
      : [...positions].reverse().find((position) => position < currentScroll - 8) ?? 0

    container.scrollTo({
      left: Math.max(0, Math.min(targetPosition, maxScrollLeft)),
      behavior: 'smooth',
    })
  }

  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container) return

    const resizeObserver = new ResizeObserver(updateScrollState)
    resizeObserver.observe(container)
    requestAnimationFrame(updateScrollState)

    window.addEventListener('resize', updateScrollState)
    return () => {
      resizeObserver.disconnect()
      window.removeEventListener('resize', updateScrollState)
    }
  }, [])

  return (
    <section className="py-8 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="mb-5 lg:mb-12">
          <div>
            <h2 className="text-2xl font-bold text-foreground lg:text-4xl">
              Cele mai iubite refugii
            </h2>
          </div>
        </div>

        <div className="relative">
          {canScrollLeft && (
            <button
              type="button"
              onClick={() => scrollRefuges('left')}
              className="absolute left-0 top-1/2 z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-lg shadow-foreground/10 backdrop-blur transition-all duration-200 hover:scale-105 hover:bg-secondary"
              aria-label="Deruleaza refugiile la stanga"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          {canScrollRight && (
            <button
              type="button"
              onClick={() => scrollRefuges('right')}
              className="absolute right-0 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-lg shadow-foreground/10 backdrop-blur transition-all duration-200 hover:scale-105 hover:bg-secondary"
              aria-label="Deruleaza refugiile la dreapta"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          )}

          <div
            ref={scrollContainerRef}
            onScroll={updateScrollState}
            className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 scroll-smooth md:gap-6 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {featuredRefuges.map((refuge) => (
              <div
                key={refuge.id}
                className="flex w-[48vw] shrink-0 snap-start sm:w-[320px] lg:w-[calc((100%_-_72px)_/_4)]"
              >
                <RefugeCard refuge={refuge} className="h-full w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
