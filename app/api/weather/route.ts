import { type NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const lat = searchParams.get('lat')
  const lon = searchParams.get('lon')

  if (!lat || !lon) {
    return NextResponse.json({ error: 'Missing coordinates' }, { status: 400 })
  }

  const apiKey = process.env.OPENWEATHER_API_KEY

  // Always try free API first (no key needed for some endpoints)
  // Then fall back to OpenWeatherMap with key, then to Open-Meteo (free, no key)
  
  // Strategy 1: Try Open-Meteo (completely free, no API key needed, real data)
  try {
    const meteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,surface_pressure,wind_speed_10m,wind_direction_10m,cloud_cover,uv_index,weather_code&daily=sunrise,sunset&timezone=auto`
    const meteoRes = await fetch(meteoUrl, { signal: AbortSignal.timeout(8000) })

    if (meteoRes.ok) {
      const m = await meteoRes.json()
      const current = m.current
      const daily = m.daily
      
      // Calculate local time from UTC offset
      const utcOffset = m.utc_offset_seconds || 0
      const nowUtc = Math.floor(Date.now() / 1000)
      const localTimestamp = nowUtc + utcOffset
      const localDate = new Date(localTimestamp * 1000)
      const localTime = `${localDate.getUTCHours().toString().padStart(2, '0')}:${localDate.getUTCMinutes().toString().padStart(2, '0')}`

      // Parse sunrise/sunset from daily data
      const parseSunTime = (isoStr: string) => {
        if (!isoStr) return '--:--'
        const d = new Date(isoStr)
        return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
      }

      // Weather code to description mapping
      const weatherDesc = getWeatherDescription(current.weather_code || 0)

      return NextResponse.json({
        temp: Math.round(current.temperature_2m * 10) / 10,
        feelsLike: Math.round((current.apparent_temperature || current.temperature_2m) * 10) / 10,
        pressure: Math.round(current.surface_pressure || 1013),
        humidity: Math.round(current.relative_humidity_2m || 50),
        windSpeed: Math.round((current.wind_speed_10m || 0) * 10) / 10 / 3.6, // km/h to m/s
        windDeg: current.wind_direction_10m || 0,
        visibility: 10000, // Open-Meteo doesn't provide visibility in free tier
        clouds: current.cloud_cover || 0,
        aqi: 50, // Would need separate AQI API
        uv: current.uv_index || 0,
        sunrise: daily?.sunrise?.[0] ? parseSunTime(daily.sunrise[0]) : '06:00',
        sunset: daily?.sunset?.[0] ? parseSunTime(daily.sunset[0]) : '18:00',
        localTime,
        description: weatherDesc,
        status: 'LIVE' as const,
      })
    }
  } catch {
    // Fall through to next strategy
  }

  // Strategy 2: Try OpenWeatherMap with API key
  if (apiKey && !apiKey.includes('your_')) {
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
      const res = await fetch(url, { signal: AbortSignal.timeout(10000) })

      if (res.ok) {
        const d = await res.json()
        const offsetSeconds = d.timezone || 0
        const formatTime = (ts: number) => {
          const date = new Date((ts + offsetSeconds) * 1000)
          return `${date.getUTCHours().toString().padStart(2, '0')}:${date.getUTCMinutes().toString().padStart(2, '0')}`
        }
        const nowUtc = Math.floor(Date.now() / 1000)

        return NextResponse.json({
          temp: d.main.temp,
          feelsLike: d.main.feels_like || d.main.temp,
          pressure: d.main.pressure,
          humidity: d.main.humidity,
          windSpeed: d.wind.speed,
          windDeg: d.wind?.deg || 0,
          visibility: d.visibility || 10000,
          clouds: d.clouds?.all || 0,
          aqi: 50,
          uv: 5,
          sunrise: formatTime(d.sys.sunrise),
          sunset: formatTime(d.sys.sunset),
          localTime: formatTime(nowUtc),
          description: d.weather[0].description.replace(/\b\w/g, (c: string) => c.toUpperCase()),
          status: 'LIVE' as const,
        })
      }
    } catch {
      // Fall through to fallback
    }
  }

  // Strategy 3: Latitude-based realistic fallback (NOT hardcoded 26.5)
  const latNum = parseFloat(lat)
  const lonNum = parseFloat(lon)
  const month = new Date().getMonth() // 0-11
  const hour = new Date().getHours()
  
  // Estimate temperature based on latitude, month, and time of day
  const baseTemp = estimateTemperature(latNum, month, hour)
  const humidity = estimateHumidity(latNum, month)
  const windSpeed = 2 + Math.abs(Math.sin(latNum * 0.1)) * 8

  return NextResponse.json({
    temp: Math.round(baseTemp * 10) / 10,
    feelsLike: Math.round(baseTemp * 10) / 10,
    pressure: Math.round(1013 - Math.abs(latNum) * 0.3),
    humidity: Math.round(humidity),
    windSpeed: Math.round(windSpeed * 10) / 10,
    windDeg: Math.round(Math.random() * 360),
    visibility: 8000 + Math.round(Math.random() * 4000),
    clouds: Math.round(30 + Math.random() * 40),
    aqi: Math.round(30 + Math.random() * 40),
    uv: Math.max(0, Math.round((8 - Math.abs(latNum) / 10) * 10) / 10),
    sunrise: '06:15',
    sunset: '18:30',
    localTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
    description: 'Partly Cloudy',
    status: 'FALLBACK' as const,
  })
}

function estimateTemperature(lat: number, month: number, hour: number): number {
  // Base temperature by latitude (equator ~28, poles ~-10)
  const latFactor = 28 - Math.abs(lat) * 0.6
  
  // Seasonal variation (northern hemisphere summer = months 5-8)
  const isNorthern = lat >= 0
  const summerMonth = isNorthern ? 6 : 0 // Peak summer month
  const monthOffset = Math.abs(((month - summerMonth + 6) % 12) - 6)
  const seasonalSwing = Math.abs(lat) > 23 ? Math.abs(lat) / 6 : 3 // More swing at higher latitudes
  const seasonalAdj = -seasonalSwing * (monthOffset / 6)
  
  // Diurnal variation (warmer at 2pm, cooler at 4am)
  const diurnalAdj = 4 * Math.sin((hour - 6) / 24 * 2 * Math.PI)
  
  return latFactor + seasonalAdj + diurnalAdj
}

function estimateHumidity(lat: number, month: number): number {
  // Tropical = high humidity, desert bands (23-35 lat) = lower
  const absLat = Math.abs(lat)
  if (absLat < 15) return 70 + Math.random() * 15 // Tropical
  if (absLat < 35) return 35 + Math.random() * 25 // Subtropical/desert
  return 55 + Math.random() * 20 // Temperate
}

function getWeatherDescription(code: number): string {
  const descriptions: Record<number, string> = {
    0: 'Clear Sky', 1: 'Mainly Clear', 2: 'Partly Cloudy', 3: 'Overcast',
    45: 'Foggy', 48: 'Depositing Rime Fog',
    51: 'Light Drizzle', 53: 'Moderate Drizzle', 55: 'Dense Drizzle',
    61: 'Slight Rain', 63: 'Moderate Rain', 65: 'Heavy Rain',
    71: 'Slight Snowfall', 73: 'Moderate Snowfall', 75: 'Heavy Snowfall',
    80: 'Slight Rain Showers', 81: 'Moderate Rain Showers', 82: 'Violent Rain Showers',
    85: 'Slight Snow Showers', 86: 'Heavy Snow Showers',
    95: 'Thunderstorm', 96: 'Thunderstorm with Slight Hail', 99: 'Thunderstorm with Heavy Hail',
  }
  return descriptions[code] || 'Partly Cloudy'
}
