import {
  convertToModelMessages,
  InferUITools,
  stepCountIs,
  streamText,
  tool,
  UIDataTypes,
  UIMessage,
  validateUIMessages,
} from 'ai'
import { openai } from '@ai-sdk/openai'
import { NextResponse, type NextRequest } from 'next/server'
import * as z from 'zod'
import { refuges, mountainRanges } from '@/lib/refuges-data'
import { getUserBySessionToken, SESSION_COOKIE_NAME } from '@/lib/auth'
import { consumeUserApiQuota } from '@/lib/api-quota'
import { getReservationAvailability } from '@/lib/user-data'

export const maxDuration = 30
export const runtime = 'nodejs'

const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

const isoDateToRoDate = (date: string) => {
  const match = date.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!match) return null

  return `${match[3]}/${match[2]}/${match[1]}`
}

const getWeatherLabel = (code: number) => {
  if (code === 0) return 'Senin'
  if ([1, 2, 3].includes(code)) return 'Parțial înnorat'
  if ([45, 48].includes(code)) return 'Ceață'
  if ([51, 53, 55, 56, 57].includes(code)) return 'Burniță'
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'Ploaie'
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Ninsoare'
  if ([95, 96, 99].includes(code)) return 'Furtună'
  return 'Condiții variabile'
}

const buildWeatherRecommendations = ({
  temperatureMin,
  temperatureMax,
  precipitationProbability,
  precipitationSum,
  windSpeed,
}: {
  temperatureMin: number
  temperatureMax: number
  precipitationProbability: number
  precipitationSum: number
  windSpeed: number
}) => {
  const recommendations = []

  if (temperatureMin < 0) {
    recommendations.push('Ia echipament de iarnă, mănuși și strat termic.')
  } else if (temperatureMin < 8) {
    recommendations.push('Ia haine călduroase și un strat impermeabil.')
  }

  if (precipitationProbability >= 50 || precipitationSum > 2) {
    recommendations.push('Planifică pentru ploaie/ninsoare și verifică starea potecilor.')
  }

  if (windSpeed >= 45) {
    recommendations.push('Vântul poate fi puternic pe creastă; evită porțiunile expuse dacă nu ai experiență.')
  }

  if (temperatureMax >= 22 && precipitationProbability < 30) {
    recommendations.push('Ia apă suficientă, protecție solară și pleacă devreme.')
  }

  recommendations.push('Verifică prognoza Salvamont/ANM înainte de plecare și anunță traseul cuiva apropiat.')

  return recommendations.join(' ')
}

const buildEstimatedWeather = (location: string, date: string, reason: string) => {
  const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00`) : new Date()
  const month = parsedDate.getMonth()
  const winter = [11, 0, 1].includes(month)
  const springAutumn = [2, 3, 4, 8, 9, 10].includes(month)
  const normalized = normalizeText(`${location}-${date}`)
  const seed = normalized.split('').reduce((total, char) => total + char.charCodeAt(0), 0)
  const weatherOptions = winter
    ? ['Ninsoare slabă', 'Cer acoperit', 'Vânt rece pe creastă']
    : springAutumn
      ? ['Parțial înnorat', 'Ploi izolate', 'Ceață pe văi']
      : ['Senin', 'Parțial înnorat', 'Averse scurte după-amiaza']
  const weather = weatherOptions[seed % weatherOptions.length]
  const baseTemperature = winter ? -5 : springAutumn ? 6 : 13
  const temperatureMin = baseTemperature + (seed % 5)
  const temperatureMax = temperatureMin + 5 + (seed % 4)
  const precipitationProbability = weather.includes('Senin') ? 15 + (seed % 15) : 35 + (seed % 45)
  const precipitationSum = Number((precipitationProbability / 22 + (seed % 4) * 0.4).toFixed(1))
  const windSpeed = 16 + (seed % 34)
  const windGusts = windSpeed + 10 + (seed % 18)

  return {
    state: 'ready' as const,
    location,
    locationType: 'estimare',
    date,
    temperature: Math.round((temperatureMin + temperatureMax) / 2),
    temperatureMin,
    temperatureMax,
    weather,
    precipitationProbability,
    precipitationSum,
    windSpeed,
    windGusts,
    source: 'Estimare RefMontAI',
    estimated: true,
    note: `Date estimate, generate deoarece ${reason}. Verifică prognoza oficială înainte de plecare.`,
    recommendations: buildWeatherRecommendations({
      temperatureMin,
      temperatureMax,
      precipitationProbability,
      precipitationSum,
      windSpeed,
    }),
  }
}

const isMoreThanOneMonthAhead = (date: string) => {
  const requestedDate = new Date(`${date}T00:00:00`)
  const limit = new Date()
  limit.setHours(0, 0, 0, 0)
  limit.setMonth(limit.getMonth() + 1)

  return requestedDate > limit
}

const getLocationTarget = (location: string) => {
  const normalizedLocation = normalizeText(location)

  const matchingRefuge = refuges.find((refuge) => {
    const normalizedName = normalizeText(refuge.name)
    return (
      normalizeText(refuge.id) === normalizedLocation ||
      normalizedName.includes(normalizedLocation) ||
      normalizedLocation.includes(normalizedName)
    )
  })

  if (matchingRefuge) {
    return {
      name: matchingRefuge.name,
      type: 'refugiu',
      latitude: matchingRefuge.coordinates.lat,
      longitude: matchingRefuge.coordinates.lng,
    }
  }

  const matchingRange = mountainRanges.find((range) => {
    const normalizedRange = normalizeText(range)
    return normalizedRange.includes(normalizedLocation) || normalizedLocation.includes(normalizedRange)
  })

  if (!matchingRange) return null

  const rangeRefuges = refuges.filter((refuge) => refuge.mountainRange === matchingRange)
  const coordinates = rangeRefuges.reduce(
    (total, refuge) => ({
      lat: total.lat + refuge.coordinates.lat,
      lng: total.lng + refuge.coordinates.lng,
    }),
    { lat: 0, lng: 0 },
  )

  return {
    name: matchingRange,
    type: 'masiv',
    latitude: coordinates.lat / rangeRefuges.length,
    longitude: coordinates.lng / rangeRefuges.length,
  }
}

const getWeatherTool = tool({
  description: 'Get real weather forecast for a Romanian mountain area or refuge on a specific date',
  inputSchema: z.object({ 
    location: z.string().describe('The mountain range or location name'),
    date: z.string().describe('The date for weather forecast (YYYY-MM-DD format)'),
  }),
  async *execute({ location, date }) {
    yield { state: 'loading' as const }

    const target = getLocationTarget(location)

    if (!target) {
      yield buildEstimatedWeather(location, date, 'locația nu a putut fi potrivită exact în baza de date')
      return
    }

    const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(new Date(`${date}T00:00:00`).getTime())

    if (!isValidDate) {
      yield buildEstimatedWeather(target.name, date, 'data nu este într-un format confirmat')
      return
    }

    if (isMoreThanOneMonthAhead(date)) {
      yield {
        state: 'ready' as const,
        location: target.name,
        locationType: target.type,
        date,
        unavailable: true,
        unavailableReason: 'Datele meteo nu pot fi furnizate pentru perioada aleasă, deoarece data este prea departe în viitor.',
      }
      return
    }

    const params = new URLSearchParams({
      latitude: target.latitude.toString(),
      longitude: target.longitude.toString(),
      daily: [
        'weather_code',
        'temperature_2m_max',
        'temperature_2m_min',
        'precipitation_probability_max',
        'precipitation_sum',
        'wind_speed_10m_max',
        'wind_gusts_10m_max',
      ].join(','),
      timezone: 'Europe/Bucharest',
      start_date: date,
      end_date: date,
    })

    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
      cache: 'no-store',
    }).catch(() => null)

    if (!response?.ok) {
      yield buildEstimatedWeather(target.name, date, 'serviciul meteo nu a returnat prognoza pentru data cerută')
      return
    }

    const forecast = await response.json()
    const daily = forecast.daily
    const weatherCode = Number(daily?.weather_code?.[0])
    const temperatureMax = Math.round(Number(daily?.temperature_2m_max?.[0]))
    const temperatureMin = Math.round(Number(daily?.temperature_2m_min?.[0]))
    const precipitationProbability = Math.round(Number(daily?.precipitation_probability_max?.[0] ?? 0))
    const precipitationSum = Number(Number(daily?.precipitation_sum?.[0] ?? 0).toFixed(1))
    const windSpeed = Math.round(Number(daily?.wind_speed_10m_max?.[0] ?? 0))
    const windGusts = Math.round(Number(daily?.wind_gusts_10m_max?.[0] ?? 0))

    if (
      Number.isNaN(weatherCode) ||
      Number.isNaN(temperatureMax) ||
      Number.isNaN(temperatureMin)
    ) {
      yield buildEstimatedWeather(target.name, date, 'prognoza nu este disponibilă pentru data cerută')
      return
    }

    yield {
      state: 'ready' as const,
      location: target.name,
      locationType: target.type,
      date,
      temperature: Math.round((temperatureMin + temperatureMax) / 2),
      temperatureMin,
      temperatureMax,
      weather: getWeatherLabel(weatherCode),
      precipitationProbability,
      precipitationSum,
      windSpeed,
      windGusts,
      source: 'Open-Meteo',
      recommendations: buildWeatherRecommendations({
        temperatureMin,
        temperatureMax,
        precipitationProbability,
        precipitationSum,
        windSpeed,
      }),
    }
  },
})

const getRefugeRecommendationsTool = tool({
  description: 'Search and return refuge recommendation cards with real reservation availability when a date is provided. Use this whenever the user asks about a refuge, specific refuge name, recommendations, booking options, available places, or a mountain area. Always pass minCapacity if the user mentions group size and date if the user mentions a trip date.',
  inputSchema: z.object({ 
    mountainRange: z.string().nullable().describe('The mountain range to search in'),
    query: z.string().nullable().describe('Specific refuge name, partial name, or free text query'),
    difficulty: z.enum(['usor', 'mediu', 'dificil']).nullable().describe('Preferred difficulty level'),
    minCapacity: z.number().nullable().describe('Minimum capacity needed'),
    date: z.string().nullable().describe('Optional trip date in YYYY-MM-DD format'),
  }),
  async *execute({ mountainRange, query, difficulty, minCapacity, date }) {
    yield { state: 'loading' as const }

    let filteredRefuges = [...refuges]
    
    if (mountainRange) {
      const normalizedMountainRange = normalizeText(mountainRange)
      filteredRefuges = filteredRefuges.filter(r => 
        normalizeText(r.mountainRange).includes(normalizedMountainRange) ||
        normalizedMountainRange.includes(normalizeText(r.mountainRange))
      )
    }

    if (query) {
      const normalizedQuery = normalizeText(query)
      filteredRefuges = filteredRefuges.filter(r =>
        normalizeText(r.name).includes(normalizedQuery) ||
        normalizeText(r.mountainRange).includes(normalizedQuery) ||
        normalizeText(r.description).includes(normalizedQuery) ||
        normalizeText(r.amenities.join(' ')).includes(normalizedQuery)
      )
    }
    
    if (difficulty) {
      filteredRefuges = filteredRefuges.filter(r => r.difficulty === difficulty)
    }
    
    const roDate = date ? isoDateToRoDate(date) : null
    const availabilityByRefuge = new Map<string, {
      reservedGuests: number
      availableGuests: number
    }>()

    if (roDate) {
      filteredRefuges = filteredRefuges.filter((refuge) => {
        const availability = getReservationAvailability(refuge.id, roDate)
        availabilityByRefuge.set(refuge.id, {
          reservedGuests: availability.reservedGuests,
          availableGuests: availability.availableGuests,
        })

        if (availability.availableGuests < 1) return false
        if (minCapacity && availability.availableGuests < minCapacity) return false

        return true
      })
    } else if (minCapacity) {
      filteredRefuges = filteredRefuges.filter(r => r.capacity >= minCapacity)
    }

    // Sort by rating
    filteredRefuges.sort((a, b) => b.rating - a.rating)
    
    // Take top 5
    const recommendations = filteredRefuges.slice(0, 5).map(r => ({
      id: r.id,
      name: r.name,
      mountainRange: r.mountainRange,
      altitude: r.altitude,
      rating: r.rating,
      reviewCount: r.reviewCount,
      capacity: r.capacity,
      availableGuests: availabilityByRefuge.get(r.id)?.availableGuests ?? null,
      reservedGuests: availabilityByRefuge.get(r.id)?.reservedGuests ?? null,
      availabilityDate: roDate,
      pricePerNight: r.pricePerNight,
      amenities: r.amenities,
      difficulty: r.difficulty,
      description: r.description,
      image: r.image,
      coordinates: r.coordinates,
    }))
    
    yield {
      state: 'ready' as const,
      recommendations,
      totalFound: filteredRefuges.length,
      minCapacity,
      date,
      availabilityDate: roDate,
    }
  },
})

// List available mountain ranges
const getMountainRangesTool = tool({
  description: 'Get a list of all available mountain ranges in Romania',
  inputSchema: z.object({}),
  execute: async () => {
    return {
      mountainRanges: mountainRanges,
      totalRanges: mountainRanges.length,
    }
  },
})

const tools = {
  getWeather: getWeatherTool,
  getRefugeRecommendations: getRefugeRecommendationsTool,
  getMountainRanges: getMountainRangesTool,
} as const

function getProviderErrorMessage(error: unknown) {
  const errorText = error instanceof Error
    ? error.message
    : typeof error === 'string'
      ? error
      : JSON.stringify(error)

  if (
    errorText.includes('insufficient_quota') ||
    errorText.includes('exceeded your current quota') ||
    errorText.includes('billing details')
  ) {
    return 'Asistentul AI nu poate răspunde momentan deoarece cheia OpenAI configurată pentru aplicație nu are quota disponibilă sau are limita de cheltuieli atinsă. Verifică billing-ul/proiectul din OpenAI Platform și cheia din .env.local.'
  }

  return 'Asistentul AI nu poate răspunde momentan. Încearcă din nou puțin mai târziu.'
}

export type ChatMessage = UIMessage<
  never,
  UIDataTypes,
  InferUITools<typeof tools>
>

export async function POST(req: NextRequest) {
  const user = getUserBySessionToken(req.cookies.get(SESSION_COOKIE_NAME)?.value)

  if (!user) {
    return NextResponse.json({ error: 'Autentificare necesară pentru asistentul AI.' }, { status: 401 })
  }

  const quota = consumeUserApiQuota(user.id, 'chat')
  if (!quota.allowed) {
    return NextResponse.json(
      {
        error: `Ai atins limita zilnică pentru asistentul AI (${quota.limit} cereri). Revino mâine sau mărește REFMONTAI_CHAT_DAILY_LIMIT.`,
      },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': quota.limit.toString(),
          'X-RateLimit-Remaining': quota.remaining.toString(),
        },
      },
    )
  }

  const body = await req.json()

  const messages = await validateUIMessages<ChatMessage>({
    messages: body.messages,
    tools,
  })
  const currentDate = new Intl.DateTimeFormat('ro-RO', {
    timeZone: 'Europe/Bucharest',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date())

  const result = streamText({
    model: openai('gpt-4o-mini'),
    system: `Ești asistentul RefMontAI, specializat strict în refugii montane, zone montane, trasee montane, vreme pentru ture montane și siguranță pe munte în România.

Data curentă în România este ${currentDate}. Folosește această dată când utilizatorul spune date relative sau o zi/lună fără an.

Reguli de domeniu:
- Răspunzi doar la întrebări despre locuri montane, refugii, cabane/refugii de urgență, trasee, echipament, vreme montană și planificarea turelor.
- Dacă utilizatorul cere altceva (programare, finanțe, știri, medicină generală, rețete, teme, conținut fără legătură cu muntele), refuză scurt și spune că poți ajuta doar cu planificare montană și refugii.
- Nu inventa refugii sau prețuri. Pentru recomandări de refugii folosește getRefugeRecommendations.
- Când utilizatorul întreabă de un refugiu anume, recomandări, locuri disponibile sau o zonă montană, folosește getRefugeRecommendations. Dacă menționează numărul de persoane, setează minCapacity cu acel număr. Dacă menționează o dată, transmite data către tool în format YYYY-MM-DD. Recomandările trebuie să țină cont de locurile rămase în acea zi, nu doar de capacitatea totală.
- Recomandările de refugii sunt afișate automat ca UI cards de getRefugeRecommendations. Nu repeta în text numele refugiilor, capacitatea, prețurile sau lista de recomandări după ce tool-ul a afișat cardurile.
- Când utilizatorul menționează unde și când vrea să meargă, folosește getRefugeRecommendations pentru zona respectivă și getWeather pentru locația/data cerută.
- Când utilizatorul cere vreme sau oferă o dată pentru tură, folosește getWeather cu data în format YYYY-MM-DD. Dacă data nu este clară, cere data exactă.
- Dacă getWeather spune că vremea este indisponibilă pentru că data este prea departe în viitor, nu inventa temperaturi sau condiții meteo.
- Dacă getWeather returnează source "Estimare RefMontAI", spune explicit că valorile meteo sunt estimative/fictive și trebuie reverificate.
- Când utilizatorul vrea zone disponibile, folosește getMountainRanges.
- Nu folosi Markdown pentru bold/italic și nu include steluțe de formatare precum **text** sau *text*. Scrie text simplu.

Răspunde întotdeauna în limba română, natural și concis. Dacă ai folosit getRefugeRecommendations, lasă cardurile să fie singurele recomandări vizibile și nu mai enumera refugiile în text. Poți adăuga doar vremea, avertizări de siguranță sau o clarificare scurtă fără să repeți lista. După getWeather, include temperatura, starea vremii, viteza vântului, precipitațiile și mențiunea că prognoza trebuie reverificată înainte de plecare.`,
    messages: await convertToModelMessages(messages),
    stopWhen: stepCountIs(5),
    tools,
  })

  const response = result.toUIMessageStreamResponse({
    onError: getProviderErrorMessage,
  })
  response.headers.set('X-RateLimit-Limit', quota.limit.toString())
  response.headers.set('X-RateLimit-Remaining', quota.remaining.toString())

  return response
}
