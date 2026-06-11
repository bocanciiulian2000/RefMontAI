"use client"

import * as React from "react"
import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"
import { DefaultChatTransport } from "ai"
import { useChat } from "@ai-sdk/react"
import { motion } from "framer-motion"
import { ArrowUpRight, CloudRain, CloudSun, LoaderIcon, MapPin, Mountain, SendIcon, Sparkles, Star, Users, Wind } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ChatMessage } from "@/app/api/chat/route"

interface UseAutoResizeTextareaProps {
  minHeight: number
  maxHeight?: number
}

function useAutoResizeTextarea({ minHeight, maxHeight }: UseAutoResizeTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const adjustHeight = useCallback(
    (reset?: boolean) => {
      const textarea = textareaRef.current
      if (!textarea) return

      if (reset) {
        textarea.style.height = `${minHeight}px`
        return
      }

      textarea.style.height = `${minHeight}px`
      const newHeight = Math.max(minHeight, Math.min(textarea.scrollHeight, maxHeight ?? Number.POSITIVE_INFINITY))
      textarea.style.height = `${newHeight}px`
    },
    [minHeight, maxHeight]
  )

  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) textarea.style.height = `${minHeight}px`
  }, [minHeight])

  useEffect(() => {
    const handleResize = () => adjustHeight()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [adjustHeight])

  return { textareaRef, adjustHeight }
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  containerClassName?: string
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, containerClassName, ...props }, ref) => (
    <div className={cn("relative", containerClassName)}>
      <textarea
        ref={ref}
        className={cn(
          "flex min-h-12 w-full resize-none rounded-md border-none bg-transparent px-3 py-3 text-sm leading-5 text-foreground md:min-h-[60px] md:px-4",
          "placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      />
    </div>
  )
)
Textarea.displayName = "Textarea"

interface AnimatedAIChatProps {
  className?: string
  minHeightClassName?: string
  title?: string
  subtitle?: string
}

const suggestedQuestionPool = [
  "Suntem 10 persoane și vrem în Făgăraș pe 15 iulie. Ce refugii recomanzi?",
  "Cum va fi vremea în Bucegi pe 20 august?",
  "Arată-mi refugii în Retezat cu minimum 12 locuri.",
  "Vreau să merg în Piatra Craiului cu 6 persoane. Ce refugiu e potrivit?",
  "Ce refugii din Munții Rodnei au capacitate mai mare?",
  "Unde găsesc refugii cu apă aproape în Făgăraș?",
  "Recomandă-mi refugii pentru o tură de vară în Bucegi.",
  "Suntem 4 persoane și vrem în Ciucaș weekendul viitor. Ce variante avem?",
  "Cum arată vremea pentru Refugiul Călțun pe 10 august?",
  "Ce refugii recomanzi în Retezat pentru un grup de 15 persoane?",
  "Care sunt cele mai potrivite refugii pentru o tură mai ușoară?",
  "Vreau un refugiu cu acces mediu și preț modest. Ce îmi recomanzi?",
]

function getRandomSuggestedQuestions() {
  return [...suggestedQuestionPool]
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)
}

function getChatErrorMessage(error: Error) {
  if (
    error.message.includes("insufficient_quota") ||
    error.message.includes("exceeded your current quota") ||
    error.message.includes("billing details") ||
    error.message.includes("quota disponibilă")
  ) {
    return "Asistentul AI nu poate răspunde momentan deoarece cheia OpenAI configurată pentru aplicație nu are quota disponibilă sau are limita de cheltuieli atinsă."
  }

  return error.message || "Asistentul AI nu poate răspunde momentan. Încearcă din nou puțin mai târziu."
}

export function AnimatedAIChat({
  className,
  minHeightClassName = "h-[min(760px,calc(100vh-180px))] min-h-[560px]",
  title = "Cu ce informații te pot ajuta astăzi?",
  subtitle = "Întreabă despre refugii, zone montane, vreme, acces și condiții de bivuac.",
}: AnimatedAIChatProps) {
  const [value, setValue] = useState("")
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([])
  const [inputFocused, setInputFocused] = useState(false)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const shouldStickToBottomRef = useRef(true)
  const { textareaRef, adjustHeight } = useAutoResizeTextarea({
    minHeight: 48,
    maxHeight: 150,
  })

  const { messages, sendMessage, status, error } = useChat<ChatMessage>({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  })

  const isLoading = status === "streaming" || status === "submitted"

  useEffect(() => {
    setSuggestedQuestions(getRandomSuggestedQuestions())
  }, [])

  useEffect(() => {
    adjustHeight()
  }, [adjustHeight, value])

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      setMousePosition({ x: event.clientX, y: event.clientY })
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  useEffect(() => {
    if (shouldStickToBottomRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
    }
  }, [messages, isLoading])

  const handleSendMessage = () => {
    if (!value.trim() || isLoading) return

    shouldStickToBottomRef.current = true
    sendMessage({ text: value.trim() })
    setValue("")
    adjustHeight(true)
  }

  const handleConversationScroll = () => {
    const scrollArea = scrollAreaRef.current
    if (!scrollArea) return

    const distanceFromBottom = scrollArea.scrollHeight - scrollArea.scrollTop - scrollArea.clientHeight
    shouldStickToBottomRef.current = distanceFromBottom < 80
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div
      className={cn(
        "relative flex w-full flex-col items-center overflow-hidden rounded-2xl border border-border bg-card p-2 text-foreground shadow-sm sm:p-6",
        minHeightClassName,
        className
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(241,245,249,0.78))]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />

      <div className="absolute inset-0 hidden overflow-hidden opacity-80 md:block">
        <div className="absolute -top-28 left-10 h-72 w-72 rounded-full bg-accent/10 blur-[110px]" />
        <div className="absolute -bottom-32 right-10 h-80 w-80 rounded-full bg-primary/8 blur-[120px]" />
      </div>

      {inputFocused ? (
        <motion.div
          className="pointer-events-none fixed z-0 h-[42rem] w-[42rem] rounded-full bg-gradient-to-r from-accent/20 via-primary/10 to-secondary/30 opacity-30 blur-[96px]"
          animate={{
            x: mousePosition.x - 336,
            y: mousePosition.y - 336,
          }}
          transition={{
            type: "spring",
            damping: 25,
            stiffness: 150,
            mass: 0.5,
          }}
        />
      ) : null}

      <motion.div
        className="relative z-10 mx-auto flex min-h-0 w-full max-w-4xl flex-1 flex-col py-1 sm:py-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
      >
        <div className="mb-2 shrink-0 text-center md:mb-5">
          <motion.div
            className="mb-2 inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1 text-xs text-muted-foreground shadow-sm backdrop-blur-xl md:mb-4 md:px-4 md:py-2 md:text-sm"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
          >
            <Sparkles className="h-4 w-4 text-accent" />
            RefMontAI
          </motion.div>
          <h2 className="pb-1 text-lg font-semibold tracking-tight text-foreground md:text-4xl">
            {title}
          </h2>
          <motion.div
            className="mx-auto mt-3 h-px max-w-md bg-gradient-to-r from-transparent via-border to-transparent"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: "100%", opacity: 1 }}
            transition={{ delay: 0.25, duration: 0.7 }}
          />
          <p className="mx-auto mt-1 max-w-xl text-xs leading-5 text-muted-foreground md:mt-4 md:text-sm md:leading-6">{subtitle}</p>
        </div>

        <motion.div
          className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-background/95 shadow-lg shadow-foreground/5 backdrop-blur-2xl md:rounded-3xl md:shadow-xl"
          initial={{ scale: 0.98 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <div
            ref={scrollAreaRef}
            onScroll={handleConversationScroll}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 [scrollbar-color:#94a3b8_transparent] [scrollbar-width:thin] sm:p-5"
          >
            {messages.length === 0 ? (
              <div className="flex h-full min-h-[150px] flex-col justify-center md:min-h-[230px]">
                <div className="mx-auto max-w-xl text-center">
                  <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary md:mb-4 md:h-14 md:w-14">
                    <Mountain className="h-6 w-6 text-primary/60 md:h-8 md:w-8" />
                  </div>
                  <p className="mb-3 text-xs leading-5 text-muted-foreground md:mb-5 md:text-sm md:leading-6">
                    Spune-mi unde vrei să mergi, data turei și ce fel de adăpost cauți. Îți pot recomanda
                    refugii, zone potrivite și informații meteo pentru locația aleasă.
                  </p>
                  <div className="flex flex-col gap-2 md:flex-row md:flex-wrap md:justify-center">
                    {suggestedQuestions.map((question, index) => (
                      <motion.button
                        key={question}
                        type="button"
                        onClick={() => {
                          setValue(question)
                          textareaRef.current?.focus()
                        }}
                        className="rounded-xl border border-border bg-card px-3 py-2 text-left text-xs leading-5 text-muted-foreground shadow-xs transition-colors hover:bg-secondary hover:text-foreground md:text-sm"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.08 }}
                      >
                        {question}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 md:space-y-4">
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div
                      className={cn(
                        "max-w-[94%] rounded-2xl px-3 py-2.5 text-sm leading-6 md:max-w-[86%] md:px-4 md:py-3",
                        message.role === "user"
                          ? "rounded-br-sm bg-primary text-primary-foreground shadow-sm"
                          : "rounded-bl-sm border border-border bg-card text-card-foreground shadow-sm"
                      )}
                    >
                      {renderMessageParts(message)}
                    </div>
                  </motion.div>
                ))}

                {isLoading && messages[messages.length - 1]?.role === "user" ? (
                  <div className="flex justify-start">
                    <div className="rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <LoaderIcon className="h-4 w-4 animate-[spin_2s_linear_infinite]" />
                        Se gândește
                        <TypingDots />
                      </div>
                    </div>
                  </div>
                ) : null}
                {error ? (
                  <div className="flex justify-start">
                    <div className="max-w-[94%] rounded-2xl rounded-bl-sm border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-sm leading-6 text-destructive md:max-w-[86%] md:px-4 md:py-3">
                      {getChatErrorMessage(error)}
                    </div>
                  </div>
                ) : null}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          <div className="shrink-0 border-t border-border bg-card/80 p-2.5 md:p-4">
            <div className="flex items-end gap-2 md:gap-3">
              <Textarea
                ref={textareaRef}
                value={value}
                onChange={(event) => {
                  setValue(event.target.value)
                  adjustHeight()
                }}
                onKeyDown={handleKeyDown}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setInputFocused(false)}
                placeholder="Scrie întrebarea ta..."
                containerClassName="min-w-0 flex-1 rounded-2xl bg-background ring-1 ring-border transition focus-within:ring-primary/30"
                disabled={isLoading}
                style={{ overflow: "hidden" }}
              />

              <motion.button
                type="button"
                onClick={handleSendMessage}
                whileHover={{ scale: value.trim() && !isLoading ? 1.02 : 1 }}
                whileTap={{ scale: value.trim() && !isLoading ? 0.97 : 1 }}
                disabled={!value.trim() || isLoading}
                className={cn(
                  "flex h-12 shrink-0 items-center gap-2 rounded-2xl px-3 text-sm font-medium transition-all md:h-[52px] md:px-4",
                  value.trim() && !isLoading
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/10"
                    : "bg-secondary text-muted-foreground"
                )}
              >
                {isLoading ? (
                  <LoaderIcon className="h-4 w-4 animate-[spin_2s_linear_infinite]" />
                ) : (
                  <SendIcon className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">Trimite</span>
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}

function renderMessageParts(message: ChatMessage) {
  const hasRecommendationCards =
    message.role === "assistant" &&
    message.parts.some((part) => part.type === "tool-getRefugeRecommendations")

  return message.parts.map((part, index) => {
    if (hasRecommendationCards && part.type === "text") {
      return null
    }

    return (
      <React.Fragment key={`${message.id}-${index}`}>
        {renderMessagePart(part)}
      </React.Fragment>
    )
  })
}

function renderMessagePart(part: ChatMessage["parts"][number]) {
  if (part.type === "text") {
    return <div className="whitespace-pre-wrap">{cleanChatText(part.text)}</div>
  }

  if (part.type === "tool-getWeather") {
    if (part.state === "output-available" && part.output) {
      const output = part.output as {
        error?: string
        location?: string
        date?: string
        temperatureMin?: number
        temperatureMax?: number
        weather?: string
        windSpeed?: number
        windGusts?: number
        precipitationProbability?: number
        precipitationSum?: number
        source?: string
        estimated?: boolean
        note?: string
        unavailable?: boolean
        unavailableReason?: string
        recommendations?: string
      }

      if (output.error) {
        return <p className="text-muted-foreground">{output.error}</p>
      }

      if (output.unavailable) {
        return (
          <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
            <div className="border-b border-border bg-secondary/70 px-4 py-3 font-semibold">
              <div className="flex items-center gap-2">
                <CloudSun className="h-4 w-4 text-accent" />
                Prognoză meteo
              </div>
            </div>
            <div className="p-4">
              <p className="text-xs text-muted-foreground">
                {output.location} - {output.date}
              </p>
              <p className="mt-3 rounded-xl border border-border bg-card p-3 text-sm leading-6 text-muted-foreground">
                {output.unavailableReason || "Datele meteo nu pot fi furnizate pentru perioada aleasă."}
              </p>
            </div>
          </div>
        )
      }

      return (
        <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-border bg-secondary/70 px-4 py-3">
            <div className="flex items-center gap-2 font-semibold">
              <CloudSun className="h-4 w-4 text-accent" />
              Prognoză meteo
            </div>
          </div>
          <div className="p-4">
            <p className="text-xs text-muted-foreground">
              {output.location} - {output.date}
            </p>
            <div className="mt-3 grid gap-2 md:grid-cols-3">
              <div className="rounded-xl border border-border bg-card p-3">
                <p className="text-xs text-muted-foreground">Temperatură</p>
                <p className="mt-1 text-lg font-bold text-foreground">
                  {output.temperatureMin}°C / {output.temperatureMax}°C
                </p>
                <p className="mt-2 text-[11px] leading-4 text-muted-foreground">
                  Verifică și alte surse meteo pentru perioada aleasă.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card p-3">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <CloudRain className="h-3.5 w-3.5" />
                  Vreme
                </div>
                <p className="mt-1 font-semibold text-foreground">{output.weather}</p>
                {typeof output.precipitationProbability === "number" ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Precipitații {output.precipitationProbability}%{typeof output.precipitationSum === "number" ? ` • ${output.precipitationSum} mm` : ""}
                  </p>
                ) : null}
              </div>
              <div className="rounded-xl border border-border bg-card p-3">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Wind className="h-3.5 w-3.5" />
                  Vânt
                </div>
                <p className="mt-1 font-semibold text-foreground">{output.windSpeed} km/h</p>
                {output.windGusts ? <p className="mt-1 text-xs text-muted-foreground">Rafale {output.windGusts} km/h</p> : null}
              </div>
            </div>
            {output.recommendations ? <p className="mt-3 text-xs leading-5 text-muted-foreground">{output.recommendations}</p> : null}
          </div>
        </div>
      )
    }

    return <LoadingTool label="Verific prognoza meteo..." />
  }

  if (part.type === "tool-getRefugeRecommendations") {
    if (part.state === "output-available" && part.output) {
      const output = part.output as {
        recommendations?: Array<{
          id: string
          name: string
          mountainRange: string
          capacity: number
          altitude: number
          rating: number
          reviewCount: number
          pricePerNight: number
          availableGuests?: number | null
          availabilityDate?: string | null
          amenities: string[]
          difficulty: "usor" | "mediu" | "dificil"
          description: string
          image: string
        }>
        totalFound?: number
        minCapacity?: number | null
      }

      return (
        <div className="mt-3 space-y-3">
          {output.recommendations?.length ? (
            output.recommendations.map((refuge) => <ChatRefugeCard key={refuge.id} refuge={refuge} />)
          ) : (
            <div className="rounded-2xl border border-border bg-secondary p-4 text-sm text-muted-foreground">
              Nu am găsit refugii care să respecte filtrele cerute
              {output.minCapacity ? `, inclusiv capacitatea minimă de ${output.minCapacity} persoane` : ""}.
            </div>
          )}
        </div>
      )
    }

    return <LoadingTool label="Caut refugii potrivite..." />
  }

  if (part.type === "tool-getMountainRanges") {
    if (part.state === "output-available" && part.output) {
      const output = part.output as { mountainRanges?: string[] }
      return (
        <div className="mt-3 flex flex-wrap gap-2">
          {output.mountainRanges?.map((range) => (
            <a
              key={range}
              href={`/refugii?mountain=${encodeURIComponent(range)}`}
              className="rounded-full border border-border bg-secondary px-3 py-1 text-xs text-muted-foreground hover:bg-muted"
            >
              {range}
            </a>
          ))}
        </div>
      )
    }

    return <LoadingTool label="Încarc zonele montane..." />
  }

  if (part.type.startsWith("tool-")) {
    return <LoadingTool label="Verific datele pentru tura ta..." />
  }

  return null
}

function cleanChatText(text: string) {
  return text
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/_(.*?)_/g, "$1")
}

function ChatRefugeCard({
  refuge,
}: {
  refuge: {
    id: string
    name: string
    mountainRange: string
    capacity: number
    availableGuests?: number | null
    availabilityDate?: string | null
    altitude: number
    rating: number
    reviewCount: number
    pricePerNight: number
    amenities: string[]
    difficulty: "usor" | "mediu" | "dificil"
    description: string
    image: string
  }
}) {
  const difficultyLabel = refuge.difficulty === "usor" ? "Acces ușor" : refuge.difficulty === "mediu" ? "Acces mediu" : "Acces dificil"
  const hasDateAvailability = typeof refuge.availableGuests === "number" && Boolean(refuge.availabilityDate)

  return (
    <a
      href={`/refugii/${refuge.id}`}
      className="group grid grid-cols-[104px_minmax(0,1fr)] overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-colors hover:bg-secondary/40 sm:grid-cols-[160px_1fr]"
    >
      <div className="relative min-h-[126px] bg-muted sm:min-h-[150px]">
        <Image
          src={refuge.image}
          alt={refuge.name}
          fill
          sizes="160px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/55 via-transparent to-transparent" />
        <span className="absolute bottom-3 left-3 rounded-full bg-card/90 px-2.5 py-1 text-xs font-medium text-foreground backdrop-blur-sm">
          {refuge.altitude}m
        </span>
      </div>

      <div className="flex min-w-0 flex-col p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {refuge.mountainRange}
          </span>
          <span className="rounded-full bg-secondary px-2 py-0.5 text-secondary-foreground">{difficultyLabel}</span>
        </div>

        <h3 className="mt-2 text-sm font-semibold leading-5 text-foreground group-hover:text-primary sm:text-base sm:leading-6">
          {refuge.name}
        </h3>

        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1 text-foreground">
            <Star className="h-3.5 w-3.5 fill-accent text-accent" />
            {refuge.rating} ({refuge.reviewCount})
          </span>
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Users className="h-3.5 w-3.5" />
            {hasDateAvailability
              ? `${refuge.availableGuests} ${refuge.availableGuests === 1 ? "loc rămas" : "locuri rămase"}`
              : `${refuge.capacity} locuri`}
          </span>
        </div>

        {hasDateAvailability ? (
          <p className="mt-2 rounded-xl bg-secondary px-3 py-2 text-xs font-medium text-secondary-foreground">
            Disponibil pentru {refuge.availabilityDate}
          </p>
        ) : null}

        <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">{refuge.description}</p>

        <div className="mt-2 hidden flex-wrap gap-1 sm:flex">
          {refuge.amenities.slice(0, 3).map((amenity) => (
            <span key={amenity} className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">
              {amenity}
            </span>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-border pt-2 sm:mt-4 sm:pt-3">
          <span className="text-sm font-bold text-foreground sm:text-base">{refuge.pricePerNight} RON <span className="text-xs font-normal text-muted-foreground">/ zi</span></span>
          <span className="inline-flex items-center gap-1 rounded-xl border border-border bg-background px-2 py-1.5 text-xs font-medium text-foreground sm:px-3 sm:py-2">
            Detalii
            <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </a>
  )
}

function LoadingTool({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 text-muted-foreground">
      <LoaderIcon className="h-4 w-4 animate-[spin_2s_linear_infinite]" />
      <span>{label}</span>
    </div>
  )
}

function TypingDots() {
  return (
    <span className="ml-1 inline-flex items-center">
      {[1, 2, 3].map((dot) => (
        <motion.span
          key={dot}
          className="mx-0.5 h-1.5 w-1.5 rounded-full bg-muted-foreground"
          initial={{ opacity: 0.3 }}
          animate={{
            opacity: [0.3, 0.9, 0.3],
            scale: [0.85, 1.1, 0.85],
          }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: dot * 0.15,
            ease: "easeInOut",
          }}
        />
      ))}
    </span>
  )
}
