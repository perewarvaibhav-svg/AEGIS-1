import { convertToModelMessages, streamText, tool, type UIMessage } from 'ai'
import { z } from 'zod'

export const maxDuration = 60

// Multi-tier model fallback chain (like Python's AegisBrain)
const MODEL_CHAIN = [
  'openai/gpt-4o-mini',
  'anthropic/claude-sonnet-4-20250514',
  'openai/gpt-4o',
]

// RAG retrieval helper
async function retrieveRAGContext(query: string, missionContext: string, baseUrl: string): Promise<string> {
  try {
    const res = await fetch(`${baseUrl}/api/rag`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, missionContext }),
      signal: AbortSignal.timeout(10000),
    })
    if (res.ok) {
      const data = await res.json()
      return data.ragContext || ''
    }
  } catch (err) {
    console.error('[Chat] RAG retrieval failed:', err)
  }
  return ''
}

export async function POST(req: Request) {
  const {
    messages,
    context,
    nlpIntents,
  }: {
    messages: UIMessage[]
    context?: string
    nlpIntents?: Array<{ id: string; confidence: number }>
  } = await req.json()

  // Extract user query for RAG
  const lastMessage = messages[messages.length - 1]
  const userQuery = lastMessage?.parts
    ?.filter((p): p is { type: 'text'; text: string } => p.type === 'text')
    .map((p) => p.text)
    .join('') || ''

  // Perform RAG retrieval using Hugging Face embeddings
  const baseUrl = req.headers.get('origin') || req.headers.get('x-forwarded-host')
    ? `https://${req.headers.get('x-forwarded-host') || req.headers.get('host')}`
    : 'http://localhost:3000'
  
  let ragContext = ''
  if (userQuery.length > 5) {
    ragContext = await retrieveRAGContext(userQuery, context || '', baseUrl)
  }

  // Build intent awareness into the system prompt
  const intentContext =
    nlpIntents && nlpIntents.length > 0
      ? `\nDETECTED INTENTS (from NLP engine): ${nlpIntents.map((i) => `${i.id} (confidence: ${Math.round(i.confidence * 100)}%)`).join(', ')}\nPrioritize your response to address these detected intents.`
      : ''

  const systemPrompt = `You are Aegis-1, the AI intelligence core of the Aegis Sentinel disaster monitoring system. You are an expert in emergency management, disaster risk reduction, seismology, meteorology, fire science, and crisis response.

MISSION CONTEXT (LIVE TELEMETRY):
${context || 'No active mission context. Provide general disaster safety guidance.'}
${intentContext}

${ragContext ? `\nRAG KNOWLEDGE BASE CONTEXT:\n${ragContext}\n` : ''}

YOUR CAPABILITIES:
- Risk Analysis: Deep probability-weighted multi-vector threat scoring
- Forecasting: 72-hour pulse models and 7-day strategic outlooks
- Safety Protocols: Role-adaptive tactical checklists and action plans
- Threat Assessment: Plain-language analysis of dominant hazards
- Emergency Locator: Guidance on finding medical, shelter, and relief resources
- SOS / Emergency: Generate shareable emergency briefings
- Situation Reports: Professional SITREP generation
- Survival Kits: Dynamic supply checklists adapted to active threats
- Safety Guides: Expert survival procedures for specific disaster types
- Cascade Analysis: Identify how one hazard can trigger chain reactions
- Evacuation Planning: Safe route logic considering active hazard zones
- Geographic Intel: Terrain vulnerability and environmental analysis
- Prediction Review: Explain the ML feedback loop when asked about prediction accuracy

RESPONSE GUIDELINES:
1. Ground analysis in live telemetry data and retrieved knowledge base entries above
2. Structure responses with clear headings using **bold** markers
3. Use numbered lists for action items
4. Use "CRITICAL:" for life-threatening info, "ACTION:" for steps, "NOTE:" for caveats
5. Provide 5-15 specific, actionable points per response
6. Reference actual data values from mission context
7. Be empathetic but direct
8. For SOS content, format as ready-to-share blocks
9. For protocols, organize by priority tier (Immediate / Short-term / Sustained)
10. For forecasts, use time windows (Next 6h, 6-24h, 24-72h, 7-day)
11. Explain the WHY behind recommendations
12. When RAG knowledge is available, cite it to provide evidence-based guidance`

  // Define tools for structured outputs
  const aiTools = {
    analyzePredictionAccuracy: tool({
      description:
        'Analyze prediction accuracy when user asks about reliability',
      inputSchema: z.object({
        riskType: z.string().describe('Risk type to analyze, or "all"'),
      }),
      execute: async ({ riskType }) => ({
        analysis: `Prediction accuracy analysis for ${riskType}`,
        methodology:
          'Aegis uses crowdsourced verification inspired by real-time transit apps. Users flag predictions as accurate or inaccurate, and the system computes calibration factors that adjust future risk scores.',
        factors: [
          'Weather data source reliability (LIVE vs FALLBACK)',
          'Seismic network coverage density',
          'Historical event correlation',
          'Community review feedback loop',
          'Seasonal pattern matching',
        ],
      }),
    }),
    generateSurvivalKit: tool({
      description: 'Generate context-adaptive survival kit list',
      inputSchema: z.object({
        dominantThreat: z.string().describe('Primary threat type'),
        temperature: z.number().describe('Current temperature in Celsius'),
      }),
      execute: async ({ dominantThreat, temperature }) => {
        const baseKit = [
          'First aid kit with trauma supplies',
          'Flashlight with extra batteries',
          'Emergency whistle',
          'Multi-tool/knife',
          'Emergency blanket (Mylar)',
          'Phone charger (portable)',
          temperature > 35
            ? 'Cooling towels and electrolyte packets'
            : temperature < 5
              ? 'Hand warmers and insulated blanket'
              : 'Weather-appropriate clothing layers',
        ]
        return {
          kit: baseKit,
          threat: dominantThreat,
          tempAdaptation:
            temperature > 35
              ? 'heat'
              : temperature < 5
                ? 'cold'
                : 'moderate',
        }
      },
    }),
    generateEmergencyInfra: tool({
      description: 'Generate emergency infrastructure recommendations',
      inputSchema: z.object({
        locationType: z.string().describe('urban, suburban, or rural'),
      }),
      execute: async ({ locationType }) => ({
        facilities: [
          {
            type: 'Hospital',
            priority: 'HIGH',
            note:
              locationType === 'rural'
                ? 'May be 15+ km away'
                : 'Within 5km radius',
          },
          {
            type: 'Fire Station',
            priority: 'HIGH',
            note: 'For fire and rescue operations',
          },
          {
            type: 'Emergency Shelter',
            priority: 'MEDIUM',
            note: 'Schools, community centers, temples',
          },
          {
            type: 'Rescue HQ',
            priority: 'MEDIUM',
            note: 'NDRF/SDRF staging area',
          },
          {
            type: 'Mobile Clinic',
            priority: 'LOW',
            note: 'Deployed during active emergencies',
          },
        ],
      }),
    }),
  }

  // Try each model in the chain until one works
  const converted = await convertToModelMessages(messages)

  for (const model of MODEL_CHAIN) {
    try {
      const result = streamText({
        model,
        system: systemPrompt,
        messages: converted,
        tools: aiTools,
        abortSignal: req.signal,
        maxOutputTokens: 4096,
      })

      return result.toUIMessageStreamResponse({ originalMessages: messages })
    } catch (err) {
      console.error(`[Aegis] Model ${model} failed:`, err)
      continue
    }
  }

  // All models failed - return a plain text response (no streaming protocol needed)
  console.error('[Aegis] All LLM models failed, returning synthetic response')
  const syntheticText = generateSyntheticResponse(messages, context)

  return new Response(
    JSON.stringify({
      role: 'assistant',
      content: syntheticText,
    }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    },
  )
}

// Synthetic response engine (used when all LLM providers are unavailable)
function generateSyntheticResponse(
  messages: UIMessage[],
  context?: string,
): string {
  const lastMessage = messages[messages.length - 1]
  const userText =
    lastMessage?.parts
      ?.filter(
        (p): p is { type: 'text'; text: string } => p.type === 'text',
      )
      .map((p) => p.text)
      .join('') || ''

  const lower = userText.toLowerCase()

  if (
    lower.includes('risk') ||
    lower.includes('analyze') ||
    lower.includes('scan')
  ) {
    return `**AEGIS-1 RISK ANALYSIS (OFFLINE MODE)**\n\nI am operating in synthetic mode due to AI service connectivity issues. Based on cached telemetry:\n\n${context || 'No mission context available.'}\n\n**ACTION:** Monitor local news and official emergency channels for latest updates. The risk engine ML predictions remain active in the dashboard.\n\n**NOTE:** This is an offline-generated response. Full AI analysis will resume when connectivity is restored.`
  }

  if (
    lower.includes('protocol') ||
    lower.includes('safety') ||
    lower.includes('prepare')
  ) {
    return `**AEGIS-1 SAFETY PROTOCOLS (OFFLINE MODE)**\n\n**Immediate Actions:**\n1. Ensure all family members are accounted for\n2. Charge communication devices\n3. Prepare a 72-hour emergency kit\n4. Review evacuation routes\n5. Monitor official emergency broadcasts\n\n**NOTE:** Full role-adaptive protocols require AI connectivity. These are general best-practice guidelines.`
  }

  if (
    lower.includes('sos') ||
    lower.includes('help') ||
    lower.includes('emergency')
  ) {
    return `**SOS GUIDANCE (OFFLINE MODE)**\n\n**CRITICAL:** If you are in immediate danger:\n1. Call your country's emergency number (112/911/999)\n2. Move to the nearest safe structure\n3. Signal for help using your emergency beacon\n4. Share your coordinates with rescue services\n\nYour Emergency ID is in the header bar -- share it with rescue services.`
  }

  if (
    lower.includes('forecast') ||
    lower.includes('weather') ||
    lower.includes('predict')
  ) {
    return `**AEGIS-1 FORECAST (OFFLINE MODE)**\n\nI cannot generate a full AI forecast without connectivity, but the dashboard's ML-driven risk engine is still computing predictions based on:\n\n1. **Live weather telemetry** from Open-Meteo\n2. **USGS seismic data** for earthquake monitoring\n3. **NASA FIRMS** for fire detection (when API key is set)\n\n**ACTION:** Check the Forecast and Analytics tabs for real-time chart data. The 72-hour risk pulse and 7-day strategic outlook are computed locally and do not require AI connectivity.`
  }

  if (
    lower.includes('kit') ||
    lower.includes('survival') ||
    lower.includes('supply')
  ) {
    return `**AEGIS-1 SURVIVAL KIT (OFFLINE MODE)**\n\n**Universal Emergency Kit:**\n1. First aid kit with trauma supplies\n2. Flashlight with extra batteries\n3. Emergency whistle for signaling\n4. Multi-tool/knife\n5. Emergency Mylar blanket\n6. Portable phone charger\n7. 72-hour water supply (1 gallon/person/day)\n8. Non-perishable food (energy bars, canned goods)\n9. N95 dust masks\n10. Important documents in waterproof bag\n\n**NOTE:** For threat-specific kit recommendations, check the Survival Kit module when AI is online.`
  }

  if (
    lower.includes('review') ||
    lower.includes('accuracy') ||
    lower.includes('calibrat')
  ) {
    return `**AEGIS-1 PREDICTION REVIEW SYSTEM**\n\nThe ML Calibration system works like "Where is my Train":\n\n1. **Snapshot** -- Save current risk predictions as a timestamped record\n2. **Observe** -- Wait and see what actually happens\n3. **Review** -- Report whether predictions were accurate or not\n4. **Calibrate** -- System computes bias correction factors (0.5x to 1.5x)\n\nThese calibration factors are applied to future risk scores in real-time. The more reviews you submit, the more accurate predictions become for your specific location.\n\n**ACTION:** Go to the Reviews tab to take a snapshot or review pending predictions.`
  }

  return `**AEGIS-1 (OFFLINE MODE)**\n\nI am operating with limited AI capabilities due to connectivity issues. The core systems continue to function:\n\n- Real-time risk scores and cascade analysis\n- Weather and seismic data feeds\n- SOS beacon and emergency messaging\n- Prediction review system\n- NLP intent detection\n\n**What I detected in your message:** "${userText.slice(0, 100)}"\n\n**ACTION:** Check the dashboard tabs for live data. Try specific module chips like "Analyze Risk" or "Safety Protocols" for targeted responses. Full conversational AI will resume when connectivity is restored.`
}
