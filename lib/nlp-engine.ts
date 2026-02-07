// Aegis Sentinel - NLP Intent Detection & Mission Orchestrator
// Inspired by the Python original's directive system + "Where is my Train" crowdsourced accuracy model

export type IntentId =
  | 'risk' | 'forecast' | 'protocol' | 'threat' | 'emergency'
  | 'sos' | 'report' | 'kit' | 'guides' | 'query'
  | 'evacuate' | 'map' | 'cascade' | 'community' | 'aid'
  | 'damage' | 'review' | 'all' | 'ai_general'

export interface DetectedIntent {
  id: IntentId
  confidence: number
  keywords: string[]
  runOrder: number
}

// Intent keyword matrix with weighted scores
const INTENT_KEYWORDS: Record<IntentId, { keywords: string[]; aliases: string[]; runOrder: number }> = {
  risk:      { keywords: ['risk', 'danger', 'hazard', 'threat level', 'probability', 'score'], aliases: ['analyze', 'scan', 'assess'], runOrder: 1 },
  forecast:  { keywords: ['forecast', 'predict', 'weather', 'tomorrow', 'next week', '72 hour', '7 day'], aliases: ['outlook', 'projection', 'trend'], runOrder: 2 },
  protocol:  { keywords: ['protocol', 'safety', 'precaution', 'checklist', 'prepare', 'protect'], aliases: ['what should i do', 'how to prepare', 'stay safe'], runOrder: 3 },
  threat:    { keywords: ['threat', 'assessment', 'dominant', 'worst', 'biggest danger'], aliases: ['what is the biggest', 'most dangerous'], runOrder: 4 },
  emergency: { keywords: ['emergency', 'hospital', 'shelter', 'fire station', 'rescue', 'facility'], aliases: ['nearest', 'where is', 'find help', 'locate'], runOrder: 5 },
  sos:       { keywords: ['sos', 'help', 'emergency', 'mayday', 'rescue me', 'save', 'critical'], aliases: ['i need help', 'i am stuck', 'trapped'], runOrder: 6 },
  report:    { keywords: ['report', 'sitrep', 'situation', 'summary', 'brief'], aliases: ['generate report', 'mission report', 'status report'], runOrder: 7 },
  kit:       { keywords: ['kit', 'survival', 'supplies', 'gear', 'equipment', 'pack'], aliases: ['what to bring', 'survival kit', 'emergency kit'], runOrder: 8 },
  guides:    { keywords: ['guide', 'how to', 'tutorial', 'instructions', 'steps', 'procedure'], aliases: ['first aid', 'water purify', 'what to do during'], runOrder: 9 },
  query:     { keywords: ['why', 'explain', 'what is', 'how does', 'tell me about', 'understand'], aliases: ['confused', 'terrified', 'scared', 'worried'], runOrder: 10 },
  evacuate:  { keywords: ['evacuate', 'escape', 'route', 'leave', 'flee', 'exit'], aliases: ['how to get out', 'safe path', 'evacuation'], runOrder: 11 },
  map:       { keywords: ['map', 'location', 'terrain', 'geography', 'zone', 'area'], aliases: ['show map', 'where am i', 'surroundings'], runOrder: 12 },
  cascade:   { keywords: ['cascade', 'chain', 'domino', 'compound', 'trigger', 'secondary'], aliases: ['chain reaction', 'cascading', 'one leads to'], runOrder: 13 },
  community: { keywords: ['community', 'report', 'signal', 'crowd', 'people', 'local'], aliases: ['community report', 'local intel', 'nearby reports'], runOrder: 14 },
  aid:       { keywords: ['aid', 'resource', 'donate', 'volunteer', 'offer', 'request'], aliases: ['community aid', 'need help', 'can offer'], runOrder: 15 },
  damage:    { keywords: ['damage', 'crack', 'structural', 'building', 'inspect', 'assess'], aliases: ['damage assessment', 'building damage', 'structural'], runOrder: 16 },
  review:    { keywords: ['review', 'accuracy', 'correct', 'wrong', 'flag', 'feedback'], aliases: ['was this right', 'prediction accuracy', 'rate prediction'], runOrder: 17 },
  all:       { keywords: ['everything', 'all', 'full analysis', 'complete', 'run all'], aliases: ['do everything', 'full scan'], runOrder: 0 },
  ai_general:{ keywords: [], aliases: [], runOrder: 99 },
}

// AI trigger keywords that always route to LLM
const AI_TRIGGER_WORDS = [
  'why', 'explain', 'help', 'terrified', 'scared', 'worried', 'anxious',
  'what should', 'how can', 'is it safe', 'am i safe', 'will it', 'could it',
  'please', 'thank you', 'i think', 'i feel', 'my family', 'my children',
]

export function detectIntent(input: string): DetectedIntent[] {
  const lower = input.toLowerCase().trim()
  if (!lower) return []

  const results: DetectedIntent[] = []

  // Check for "run all" first
  if (/\b(everything|all|full analysis|complete scan|run all)\b/.test(lower)) {
    return Object.entries(INTENT_KEYWORDS)
      .filter(([id]) => id !== 'all' && id !== 'ai_general')
      .map(([id, config]) => ({
        id: id as IntentId,
        confidence: 0.8,
        keywords: ['all'],
        runOrder: config.runOrder,
      }))
      .sort((a, b) => a.runOrder - b.runOrder)
  }

  for (const [intentId, config] of Object.entries(INTENT_KEYWORDS)) {
    if (intentId === 'all' || intentId === 'ai_general') continue

    const matched: string[] = []
    let score = 0

    // Primary keyword matching
    for (const kw of config.keywords) {
      if (lower.includes(kw)) {
        matched.push(kw)
        score += 0.4
      }
    }

    // Alias matching (phrase-level)
    for (const alias of config.aliases) {
      if (lower.includes(alias)) {
        matched.push(alias)
        score += 0.3
      }
    }

    if (score > 0) {
      results.push({
        id: intentId as IntentId,
        confidence: Math.min(score, 1),
        keywords: matched,
        runOrder: config.runOrder,
      })
    }
  }

  // If no specific intent, check for AI triggers
  if (results.length === 0) {
    const hasAiTrigger = AI_TRIGGER_WORDS.some((w) => lower.includes(w))
    if (hasAiTrigger || lower.length > 10) {
      results.push({
        id: 'ai_general',
        confidence: 0.6,
        keywords: AI_TRIGGER_WORDS.filter((w) => lower.includes(w)),
        runOrder: 99,
      })
    }
  }

  return results.sort((a, b) => b.confidence - a.confidence || a.runOrder - b.runOrder)
}

// Generate a dependency-aware run order for multiple intents
export function getExecutionPlan(intents: DetectedIntent[]): DetectedIntent[] {
  const RUN_ORDER: IntentId[] = [
    'risk', 'forecast', 'cascade', 'threat', 'protocol',
    'emergency', 'kit', 'report', 'evacuate', 'map',
    'community', 'aid', 'damage', 'guides', 'sos',
    'review', 'query',
  ]

  return [...intents].sort((a, b) => {
    const aIdx = RUN_ORDER.indexOf(a.id)
    const bIdx = RUN_ORDER.indexOf(b.id)
    return (aIdx === -1 ? 99 : aIdx) - (bIdx === -1 ? 99 : bIdx)
  })
}

// Map intent to a chat prompt for the LLM
export function intentToPrompt(intent: IntentId): string | null {
  const prompts: Partial<Record<IntentId, string>> = {
    risk: 'Perform a deep risk analysis of all active disaster vectors for my current location. Include probability drift, compounding factors, and severity timeline.',
    forecast: 'Generate a detailed 72-hour disaster forecast and 7-day strategic outlook. Include weather pattern shifts and predicted escalation windows.',
    protocol: 'Generate comprehensive safety protocols tailored to my role and active threats. Include immediate actions and preparation checklists.',
    threat: 'Provide a complete threat assessment of the dominant hazards in my area. Explain each threat and its cascade potential.',
    emergency: 'List the nearest emergency resources: medical facilities, shelters, fire stations. Provide guidance on safe routes to reach them.',
    sos: 'I need emergency assistance. Generate a complete SOS briefing with my situation summary and priority survival actions.',
    report: 'Generate a professional disaster situation report (SITREP) for my location with threat levels and recommended response actions.',
    kit: 'Create a dynamic survival kit checklist adapted to my specific coordinates, active threats, and weather conditions.',
    guides: 'Provide survival best-practices for the specific disaster types threatening my area with step-by-step instructions.',
    query: 'Explain the disaster risks in my area, the underlying science, historical patterns, and expert recommendations.',
    evacuate: 'Help me plan safe evacuation routes from my location considering active hazard zones and terrain.',
    map: 'Provide a geographic analysis of hazard zones around my coordinates including terrain vulnerabilities and safe areas.',
    cascade: 'Analyze potential disaster cascade chains for my location. How could one hazard trigger another?',
    community: 'Show me recent community reports and local intelligence about hazards near my location.',
    aid: 'Help me find or offer community aid resources near my location.',
    damage: 'Help me assess structural damage. What should I look for and how to evaluate building safety?',
    review: 'Show me the prediction accuracy review dashboard. How accurate have the risk predictions been?',
  }
  return prompts[intent] ?? null
}
