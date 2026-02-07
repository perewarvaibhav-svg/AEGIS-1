import { type NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const lat = Number(searchParams.get('lat'))
  const lon = Number(searchParams.get('lon'))

  if (Number.isNaN(lat) || Number.isNaN(lon)) {
    return NextResponse.json({ error: 'Invalid coordinates' }, { status: 400 })
  }

  const firmsKey = process.env.NASA_FIRMS_API_KEY

  // Strategy 1: Try NASA FIRMS API
  if (firmsKey && !firmsKey.includes('your_')) {
    try {
      const url = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${firmsKey}/VIIRS_SNPP_NRT/${lat - 2},${lon - 2},${lat + 2},${lon + 2}/1`
      const res = await fetch(url, { signal: AbortSignal.timeout(10000) })

      if (res.ok) {
        const text = await res.text()
        const lines = text.trim().split('\n')
        const points: { lat: number; lon: number; brightness: number; confidence: string }[] = []

        if (lines.length > 1) {
          const headers = lines[0].split(',')
          const latIdx = headers.indexOf('latitude')
          const lonIdx = headers.indexOf('longitude')
          const brightIdx = headers.indexOf('bright_ti4') !== -1 ? headers.indexOf('bright_ti4') : headers.indexOf('brightness')
          const confIdx = headers.indexOf('confidence')

          for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(',')
            if (cols.length > Math.max(latIdx, lonIdx)) {
              points.push({
                lat: parseFloat(cols[latIdx]),
                lon: parseFloat(cols[lonIdx]),
                brightness: brightIdx >= 0 ? parseFloat(cols[brightIdx]) : 0,
                confidence: confIdx >= 0 ? cols[confIdx] : 'nominal',
              })
            }
          }
        }

        return NextResponse.json({
          count: points.length,
          points,
          status: 'LIVE' as const,
        })
      }
    } catch {
      // Fall through
    }
  }

  // Strategy 2: Generate plausible demo data based on location characteristics
  const isFireProne = (
    (lat > 30 && lat < 45 && lon > -125 && lon < -115) || // California
    (lat > -35 && lat < -20 && lon > 130 && lon < 155) || // Australia
    (lat > -15 && lat < 0 && lon > -65 && lon < -45) || // Amazon
    (lat > 35 && lat < 45 && lon > 20 && lon < 45) // Mediterranean
  )
  
  const month = new Date().getMonth()
  const isFireSeason = [4, 5, 6, 7, 8, 9].includes(month)
  const count = isFireProne && isFireSeason ? Math.floor(Math.random() * 6) + 1 : Math.floor(Math.random() * 3)

  const points = Array.from({ length: count }, () => ({
    lat: lat + (Math.random() - 0.5) * 2,
    lon: lon + (Math.random() - 0.5) * 2,
    brightness: 300 + Math.random() * 100,
    confidence: 'nominal',
  }))

  return NextResponse.json({
    count,
    points,
    status: 'DEMO' as const,
  })
}
