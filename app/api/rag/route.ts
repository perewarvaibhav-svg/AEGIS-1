import { type NextRequest, NextResponse } from 'next/server'

// Hugging Face RAG: Disaster knowledge base with embedding-based retrieval
// Uses Hugging Face Inference API for embeddings + local vector search

const HF_API_URL = 'https://api-inference.huggingface.co/pipeline/feature-extraction/sentence-transformers/all-MiniLM-L6-v2'

// Disaster knowledge corpus for RAG retrieval
const KNOWLEDGE_BASE: { id: string; category: string; text: string; embedding?: number[] }[] = [
  // Flood
  { id: 'flood-1', category: 'Flood', text: 'During floods, move immediately to higher ground. Never walk, swim, or drive through flood waters. Just 6 inches of moving water can knock you down, and 1 foot of water can sweep your vehicle away.' },
  { id: 'flood-2', category: 'Flood', text: 'Flash floods can occur within minutes of excessive rainfall. Monitor weather alerts and have an evacuation plan ready. If told to evacuate, do so immediately.' },
  { id: 'flood-3', category: 'Flood', text: 'After a flood, avoid walking or driving through flood waters. Stay off bridges over fast-moving water. Stay away from damaged areas and downed power lines. Document damage with photographs for insurance.' },
  { id: 'flood-4', category: 'Flood', text: 'Flood risk factors include proximity to rivers and coastlines, low elevation, soil saturation, urbanization reducing drainage, and deforestation. Monsoon seasons in South and Southeast Asia bring heightened flood risk from June to September.' },
  // Earthquake
  { id: 'eq-1', category: 'Seismic', text: 'During an earthquake, DROP to your hands and knees, take COVER under a sturdy desk or table, and HOLD ON until the shaking stops. Stay away from windows, outside doors, and walls.' },
  { id: 'eq-2', category: 'Seismic', text: 'The Ring of Fire around the Pacific Ocean accounts for approximately 81% of the world\'s largest earthquakes. Countries like Japan, Indonesia, Chile, and the western United States are at highest risk.' },
  { id: 'eq-3', category: 'Seismic', text: 'Aftershocks can occur for weeks or months after a major earthquake and can be strong enough to cause additional damage. Stay prepared and have emergency supplies ready for extended periods.' },
  // Cyclone
  { id: 'cyc-1', category: 'Cyclone', text: 'Cyclones (hurricanes/typhoons) form over warm ocean waters above 26.5 degrees Celsius. Wind speeds can exceed 250 km/h. The eye wall contains the most destructive winds.' },
  { id: 'cyc-2', category: 'Cyclone', text: 'During a cyclone, stay indoors in the strongest part of the building, away from windows. Board up windows before the storm arrives. Store at least 3 days of water and non-perishable food.' },
  { id: 'cyc-3', category: 'Cyclone', text: 'Storm surge during cyclones can raise water levels by 4 to 6 meters, causing catastrophic coastal flooding. Evacuate from low-lying coastal areas when warnings are issued.' },
  // Heatwave
  { id: 'heat-1', category: 'Heatwave', text: 'Heatwaves kill more people globally than any other natural disaster. Stay hydrated by drinking water every 15-20 minutes. Avoid strenuous outdoor activity during peak heat hours (10 AM to 4 PM).' },
  { id: 'heat-2', category: 'Heatwave', text: 'Heat exhaustion symptoms include heavy sweating, weakness, cold/pale/clammy skin, nausea, and fainting. Move to a cooler location, apply cool cloths, and sip water. Heat stroke (body temp above 103F) is a medical emergency requiring immediate 911/112 call.' },
  // Wildfire
  { id: 'fire-1', category: 'Wildfire', text: 'Wildfires can spread at speeds up to 14 mph in forests and 40 mph in grasslands. Create defensible space around your home by clearing vegetation within 30 feet. Have an evacuation bag ready at all times during fire season.' },
  { id: 'fire-2', category: 'Wildfire', text: 'Wildfire smoke contains fine particulate matter (PM2.5) that penetrates deep into lungs. Use N95/P100 respirators, seal windows with wet towels, and run air purifiers. People with asthma and heart disease are at elevated risk.' },
  // Tsunami
  { id: 'tsu-1', category: 'Tsunami', text: 'A tsunami can travel across the ocean at speeds up to 800 km/h. If you feel an earthquake near the coast, move to higher ground immediately without waiting for official warnings. Natural warning signs include a rapid fall in sea level.' },
  { id: 'tsu-2', category: 'Tsunami', text: 'Tsunami waves can reach heights of 30 meters or more. The first wave is often not the largest. Stay away from the coast for at least 12 hours after the first wave, as successive waves can arrive for hours.' },
  // Landslide
  { id: 'land-1', category: 'Landslide', text: 'Landslide warning signs include new cracks in plaster, tilting trees, doors or windows sticking, water seeping from hillside, and rumbling sounds. During heavy rain on steep terrain, stay alert and ready to evacuate.' },
  { id: 'land-2', category: 'Landslide', text: 'Landslides are triggered by heavy rainfall, earthquakes, volcanic eruptions, or human activities like deforestation and construction. Avoid building on steep slopes, near drainage channels, or at the base of hills.' },
  // Drought
  { id: 'dro-1', category: 'Drought', text: 'During drought, conserve water by fixing leaks, taking shorter showers, and watering plants during cool hours. Store water for emergencies: 1 gallon per person per day for at least 3 days. Agricultural impacts include crop failure and livestock stress.' },
  // Avalanche
  { id: 'ava-1', category: 'Avalanche', text: 'Avalanches typically occur on slopes between 30 to 45 degrees. Warning signs include recent heavy snowfall, wind-deposited snow, rapid temperature changes, and cracking sounds when walking on snow. Carry avalanche beacons, probes, and shovels in backcountry.' },
  // Volcano
  { id: 'vol-1', category: 'Volcano', text: 'Volcanic eruptions can produce pyroclastic flows traveling at 700 km/h with temperatures up to 1000 degrees Celsius. Ashfall can collapse roofs, contaminate water, and cause respiratory problems. Evacuate when authorities advise.' },
  // General preparedness
  { id: 'gen-1', category: 'General', text: 'Every household should have an emergency kit containing water (1 gallon/person/day), non-perishable food, first aid supplies, flashlight, batteries, whistle, dust masks, medications, important documents, and cash.' },
  { id: 'gen-2', category: 'General', text: 'Create a family emergency plan: designate meeting points, know evacuation routes, keep emergency contact cards, practice drills quarterly, and register with local emergency notification systems.' },
  { id: 'gen-3', category: 'General', text: 'The Sendai Framework for Disaster Risk Reduction 2015-2030 emphasizes understanding disaster risk, strengthening governance, investing in resilience, and enhancing preparedness for effective response and Build Back Better in recovery.' },
  // Indian-specific
  { id: 'ind-1', category: 'India', text: 'India\'s National Disaster Management Authority (NDMA) coordinates disaster response. Key numbers: NDMA Helpline 1078, Police 100, Fire 101, Ambulance 102/108. State Disaster Response Forces (SDRF) and National Disaster Response Force (NDRF) provide rescue operations.' },
  { id: 'ind-2', category: 'India', text: 'India faces diverse disaster risks: monsoon floods in Assam, Bihar, and Kerala; cyclones in Odisha and Andhra Pradesh; earthquakes in Himalayan and Northeast regions (Zone IV-V); heatwaves in Rajasthan and central India; landslides in Western Ghats and Himalayas.' },
]

// In-memory embedding cache
let embeddingsCache: Map<string, number[]> = new Map()

async function getEmbedding(text: string, apiKey: string): Promise<number[]> {
  const cached = embeddingsCache.get(text)
  if (cached) return cached

  try {
    const res = await fetch(HF_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs: text, options: { wait_for_model: true } }),
      signal: AbortSignal.timeout(15000),
    })

    if (!res.ok) {
      console.error(`[RAG] HF API error: ${res.status}`)
      return []
    }

    const data = await res.json()
    const embedding = Array.isArray(data) ? data : []
    if (embedding.length > 0) {
      embeddingsCache.set(text, embedding)
    }
    return embedding
  } catch (err) {
    console.error('[RAG] Embedding fetch error:', err)
    return []
  }
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length === 0 || b.length === 0 || a.length !== b.length) return 0
  let dotProduct = 0
  let normA = 0
  let normB = 0
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  const denominator = Math.sqrt(normA) * Math.sqrt(normB)
  return denominator === 0 ? 0 : dotProduct / denominator
}

// Keyword-based fallback retrieval (when HF API unavailable)
function keywordSearch(query: string, topK: number = 5): typeof KNOWLEDGE_BASE {
  const lower = query.toLowerCase()
  const scored = KNOWLEDGE_BASE.map((doc) => {
    const docLower = doc.text.toLowerCase()
    const catLower = doc.category.toLowerCase()
    let score = 0

    // Category match (high weight)
    if (lower.includes(catLower) || catLower.includes(lower.split(' ')[0])) score += 5

    // Word overlap
    const queryWords = lower.split(/\s+/).filter((w) => w.length > 3)
    for (const word of queryWords) {
      if (docLower.includes(word)) score += 1
    }

    return { ...doc, score }
  })

  return scored
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
}

export async function POST(req: NextRequest) {
  try {
    const { query, missionContext } = await req.json()

    if (!query || typeof query !== 'string') {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 })
    }

    const hfKey = process.env.HUGGINGFACE_API_KEY
    let retrievedDocs: typeof KNOWLEDGE_BASE = []

    if (hfKey && hfKey.length > 5) {
      // Semantic search with HF embeddings
      const queryEmbedding = await getEmbedding(query, hfKey)

      if (queryEmbedding.length > 0) {
        // Get embeddings for knowledge base (cached)
        const docsWithEmbeddings = await Promise.all(
          KNOWLEDGE_BASE.map(async (doc) => {
            const emb = await getEmbedding(doc.text.slice(0, 256), hfKey)
            return { ...doc, embedding: emb }
          })
        )

        // Rank by cosine similarity
        const ranked = docsWithEmbeddings
          .filter((d) => d.embedding && d.embedding.length > 0)
          .map((d) => ({
            ...d,
            similarity: cosineSimilarity(queryEmbedding, d.embedding!),
          }))
          .sort((a, b) => b.similarity - a.similarity)
          .slice(0, 5)

        retrievedDocs = ranked
      } else {
        // Fallback to keyword search
        retrievedDocs = keywordSearch(query)
      }
    } else {
      // No HF key: keyword-based retrieval
      retrievedDocs = keywordSearch(query)
    }

    // Build RAG context string
    const ragContext = retrievedDocs.length > 0
      ? retrievedDocs.map((d, i) => `[${i + 1}] (${d.category}) ${d.text}`).join('\n\n')
      : 'No specific knowledge base entries found for this query.'

    // Augmented context combining RAG + mission data
    const augmentedContext = `
RETRIEVED KNOWLEDGE (from Aegis Disaster Knowledge Base):
${ragContext}

MISSION TELEMETRY:
${missionContext || 'No active mission context.'}

INSTRUCTION: Use the retrieved knowledge above to ground your response in verified disaster safety information. Combine it with the live mission telemetry data to provide location-specific, actionable advice.`

    return NextResponse.json({
      ragContext: augmentedContext,
      docsRetrieved: retrievedDocs.length,
      method: hfKey ? 'semantic' : 'keyword',
      sources: retrievedDocs.map((d) => ({ id: d.id, category: d.category })),
    })
  } catch (err) {
    console.error('[RAG] Error:', err)
    return NextResponse.json({
      ragContext: 'RAG retrieval temporarily unavailable. Providing response from general knowledge.',
      docsRetrieved: 0,
      method: 'fallback',
      sources: [],
    })
  }
}
