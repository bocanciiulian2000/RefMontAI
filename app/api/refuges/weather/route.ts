import { NextResponse, type NextRequest } from 'next/server'
import { isPastRoDate, parseRoDate } from '@/lib/date'
import { getRefugeById } from '@/lib/approved-refuges'

export const runtime = 'nodejs'

function roDateToIsoDate(value: string) {
  const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (!match) return null

  return `${match[3]}-${match[2]}-${match[1]}`
}

function isMoreThanOneMonthAhead(date: Date) {
  const limit = new Date()
  limit.setHours(0, 0, 0, 0)
  limit.setMonth(limit.getMonth() + 1)

  return date > limit
}

function getWeatherLabel(code: number) {
  if (code === 0) return 'Senin'
  if ([1, 2, 3].includes(code)) return 'Parțial înnorat'
  if ([45, 48].includes(code)) return 'Ceață'
  if ([51, 53, 55, 56, 57].includes(code)) return 'Burniță'
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'Ploaie'
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Ninsoare'
  if ([95, 96, 99].includes(code)) return 'Furtună'

  return 'Condiții variabile'
}

function buildFallbackWeather(
  refuge: NonNullable<ReturnType<typeof getRefugeById>>,
  date: string,
  isoDate: string
) {
  const parsedDate = new Date(`${isoDate}T00:00:00`)
  const month = parsedDate.getMonth()
  const winter = [11, 0, 1].includes(month)
  const springAutumn = [2, 3, 4, 8, 9, 10].includes(month)
  const seed = `${refuge.id}-${date}`.split('').reduce((total, char) => total + char.charCodeAt(0), 0)
  const weatherOptions = winter
    ? ['Ninsoare slabă', 'Cer acoperit', 'Vânt rece pe creastă']
    : springAutumn
      ? ['Parțial înnorat', 'Ploi izolate', 'Ceață pe văi']
      : ['Senin', 'Parțial înnorat', 'Averse scurte după-amiaza']
  const baseTemperature = winter ? -4 : springAutumn ? 9 : 17
  const altitudeAdjustment = Math.round(refuge.altitude / 450)
  const temperatureMin = baseTemperature - altitudeAdjustment + (seed % 4)
  const temperatureMax = temperatureMin + 5 + (seed % 3)

  return {
    refugeId: refuge.id,
    refugeName: refuge.name,
    date,
    temperatureMin,
    temperatureMax,
    weather: weatherOptions[seed % weatherOptions.length],
    source: 'RefMontAI',
    fallback: true,
  }
}

export async function GET(request: NextRequest) {
  const refugeId = request.nextUrl.searchParams.get('refugeId') || ''
  const date = request.nextUrl.searchParams.get('date') || ''
  const parsedDate = parseRoDate(date)

  if (!refugeId) {
    return NextResponse.json({ error: 'Refugiul este obligatoriu.' }, { status: 400 })
  }

  if (!parsedDate || isPastRoDate(date)) {
    return NextResponse.json(
      { error: 'Data trebuie să fie validă, viitoare și în format dd/mm/yyyy.' },
      { status: 400 }
    )
  }

  const refuge = getRefugeById(refugeId)
  if (!refuge) {
    return NextResponse.json({ error: 'Refugiul nu există.' }, { status: 404 })
  }

  const isoDate = roDateToIsoDate(date)
  if (!isoDate) {
    return NextResponse.json({ error: 'Data este invalidă.' }, { status: 400 })
  }

  if (isMoreThanOneMonthAhead(parsedDate)) {
    return NextResponse.json({
      refugeId: refuge.id,
      date,
      unavailable: true,
      unavailableReason: 'Prognoza meteo pentru această dată va fi disponibilă mai aproape de tură.',
    })
  }

  const params = new URLSearchParams({
    latitude: refuge.coordinates.lat.toString(),
    longitude: refuge.coordinates.lng.toString(),
    daily: ['weather_code', 'temperature_2m_max', 'temperature_2m_min'].join(','),
    timezone: 'Europe/Bucharest',
    start_date: isoDate,
    end_date: isoDate,
  })

  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
    cache: 'no-store',
  }).catch(() => null)

  if (!response?.ok) {
    return NextResponse.json(buildFallbackWeather(refuge, date, isoDate))
  }

  const forecast = await response.json()
  const daily = forecast.daily
  const weatherCode = Number(daily?.weather_code?.[0])
  const temperatureMax = Math.round(Number(daily?.temperature_2m_max?.[0]))
  const temperatureMin = Math.round(Number(daily?.temperature_2m_min?.[0]))

  if (
    Number.isNaN(weatherCode) ||
    Number.isNaN(temperatureMax) ||
    Number.isNaN(temperatureMin)
  ) {
    return NextResponse.json(buildFallbackWeather(refuge, date, isoDate))
  }

  return NextResponse.json({
    refugeId: refuge.id,
    refugeName: refuge.name,
    date,
    temperatureMin,
    temperatureMax,
    weather: getWeatherLabel(weatherCode),
    source: 'Open-Meteo',
  })
}
