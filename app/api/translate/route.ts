import { type NextRequest, NextResponse } from 'next/server'

// Server-side translation endpoint to avoid CORS issues with direct Google Translate calls
// Supports batch translation for efficiency

export async function POST(req: NextRequest) {
  try {
    const { texts, targetLang }: { texts: string[]; targetLang: string } = await req.json()

    if (!texts || !Array.isArray(texts) || texts.length === 0 || !targetLang) {
      return NextResponse.json({ error: 'texts array and targetLang required' }, { status: 400 })
    }

    // Limit batch size
    const batch = texts.slice(0, 20)
    const results: Record<string, string> = {}

    // Use Google Translate unofficial API server-side (no CORS issues)
    await Promise.all(
      batch.map(async (text) => {
        if (!text || text.length === 0) {
          results[text] = text
          return
        }
        try {
          const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(text)}`
          const res = await fetch(url, { signal: AbortSignal.timeout(5000) })
          if (res.ok) {
            const data = await res.json()
            const translated: string = data?.[0]?.map((s: string[]) => s[0]).join('') || text
            results[text] = translated
          } else {
            results[text] = text
          }
        } catch {
          results[text] = text
        }
      })
    )

    return NextResponse.json({ translations: results })
  } catch {
    return NextResponse.json({ error: 'Translation failed' }, { status: 500 })
  }
}
