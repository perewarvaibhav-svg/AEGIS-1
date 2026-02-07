// Aegis Sentinel - Client-side mission state management
import type {
  WeatherData, SeismicData, FireData, SentinelData, MosdacData,
  RiskScore, ForecastPoint, CascadeWarning, CasualtyProjection,
  StrategicForecast, TacticalTimelinePoint, AidEntry, CommunityReport,
  LinkedDevice, SessionData, SystemHealth, DamageAssessment,
  ThreatChecklist,
} from './types'

export interface MissionState {
  city: string
  lat: number
  lon: number
  role: string
  locked: boolean
  weather: WeatherData | null
  seismic: SeismicData | null
  fires: FireData | null
  sentinel: SentinelData | null
  mosdac: MosdacData | null
  risks: RiskScore[]
  forecast: ForecastPoint[]
  cascades: CascadeWarning[]
  casualties: CasualtyProjection | null
  strategicForecast: StrategicForecast[]
  tacticalTimeline: TacticalTimelinePoint[]
  activePanel: string | null
  emergencyId: string
  // Community features
  aidNetwork: AidEntry[]
  communityReports: CommunityReport[]
  // Device linking
  linkedDevice: LinkedDevice | null
  // System health
  systemHealth: SystemHealth[]
  // Language
  language: string
  languageRegion: 'india' | 'global'
  // Theme
  theme: 'dark' | 'light'
  // Damage assessment
  damageAssessment: DamageAssessment | null
  // Threat checklist
  threatChecklist: ThreatChecklist[]
  // Session metadata
  sessionId: string
}

export function generateEmergencyId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = 'EM-'
  for (let i = 0; i < 6; i++) {
    result += chars[Math.floor(Math.random() * chars.length)]
  }
  return result
}

export function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

export const DEFAULT_AID_NETWORK: AidEntry[] = [
  {
    id: 'aid-1', type: 'offer', resource: 'Drinking Water', description: '500 bottles available',
    lat: 0, lon: 0, timestamp: new Date().toISOString(), contact: 'Local NGO',
  },
  {
    id: 'aid-2', type: 'offer', resource: 'First Aid Kits', description: '50 kits ready for distribution',
    lat: 0, lon: 0, timestamp: new Date().toISOString(), contact: 'Red Cross Chapter',
  },
  {
    id: 'aid-3', type: 'request', resource: 'Tarpaulins', description: 'Need 200 tarps for shelters',
    lat: 0, lon: 0, timestamp: new Date().toISOString(), contact: 'District Admin',
  },
  {
    id: 'aid-4', type: 'offer', resource: 'Transport', description: '3 trucks available for evacuation',
    lat: 0, lon: 0, timestamp: new Date().toISOString(), contact: 'Volunteer Group',
  },
]

export const DEFAULT_THREAT_CHECKLIST: ThreatChecklist[] = [
  { id: 'tc-1', label: 'Verify all family members are accounted for', checked: false },
  { id: 'tc-2', label: 'Confirm emergency supplies are accessible', checked: false },
  { id: 'tc-3', label: 'Check communication devices are charged', checked: false },
  { id: 'tc-4', label: 'Review evacuation routes with household', checked: false },
  { id: 'tc-5', label: 'Secure important documents in waterproof bag', checked: false },
  { id: 'tc-6', label: 'Fill vehicles with fuel', checked: false },
  { id: 'tc-7', label: 'Store 72h water supply (1 gallon/person/day)', checked: false },
  { id: 'tc-8', label: 'Alert neighbors and vulnerable persons nearby', checked: false },
]

export const DEFAULT_MISSION: MissionState = {
  city: '',
  lat: 0,
  lon: 0,
  role: 'General User',
  locked: false,
  weather: null,
  seismic: null,
  fires: null,
  sentinel: null,
  mosdac: null,
  risks: [],
  forecast: [],
  cascades: [],
  casualties: null,
  strategicForecast: [],
  tacticalTimeline: [],
  activePanel: null,
  emergencyId: '',
  aidNetwork: DEFAULT_AID_NETWORK,
  communityReports: [],
  linkedDevice: null,
  systemHealth: [],
  language: 'en',
  languageRegion: 'india',
  theme: 'dark',
  damageAssessment: null,
  threatChecklist: DEFAULT_THREAT_CHECKLIST,
  sessionId: '',
}

// Session save/load helpers (browser-based)
export function saveSession(mission: MissionState): void {
  try {
    const session: SessionData = {
      id: mission.sessionId || generateSessionId(),
      title: `Mission: ${mission.city}`,
      city: mission.city,
      lat: mission.lat,
      lon: mission.lon,
      role: mission.role,
      emergencyId: mission.emergencyId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      chatHistory: [],
    }
    const sessions = getAllSessions()
    const existingIdx = sessions.findIndex((s) => s.id === session.id)
    if (existingIdx >= 0) {
      sessions[existingIdx] = { ...sessions[existingIdx], ...session, updatedAt: new Date().toISOString() }
    } else {
      sessions.push(session)
    }
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('aegis_sessions', JSON.stringify(sessions))
      window.localStorage.setItem('aegis_current_session', session.id)
    }
  } catch {
    // Silent fail for storage errors
  }
}

export function getAllSessions(): SessionData[] {
  try {
    if (typeof window === 'undefined') return []
    const raw = window.localStorage.getItem('aegis_sessions')
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(validateSessionData)
  } catch {
    return []
  }
}

export function loadSession(sessionId: string): SessionData | null {
  const sessions = getAllSessions()
  return sessions.find((s) => s.id === sessionId) || null
}

export function deleteSession(sessionId: string): void {
  try {
    const sessions = getAllSessions().filter((s) => s.id !== sessionId)
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('aegis_sessions', JSON.stringify(sessions))
    }
  } catch {
    // Silent fail
  }
}

export function renameSession(sessionId: string, newTitle: string): void {
  try {
    const sessions = getAllSessions()
    const session = sessions.find((s) => s.id === sessionId)
    if (session) {
      session.title = newTitle
      session.updatedAt = new Date().toISOString()
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('aegis_sessions', JSON.stringify(sessions))
      }
    }
  } catch {
    // Silent fail
  }
}

export function clearAllSessions(): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('aegis_sessions')
      window.localStorage.removeItem('aegis_current_session')
    }
  } catch {
    // Silent fail
  }
}

function validateSessionData(data: unknown): data is SessionData {
  if (!data || typeof data !== 'object') return false
  const d = data as Record<string, unknown>
  return typeof d.id === 'string' && typeof d.city === 'string' && typeof d.lat === 'number' && typeof d.lon === 'number'
}

// Sanitize text input
export function sanitizeTextInput(text: string, maxLength = 500): string {
  return text
    .replace(/<[^>]*>/g, '')
    .replace(/[<>"'&]/g, '')
    .trim()
    .slice(0, maxLength)
}

// Generate offline SMS packet
export function generateSMSPacket(mission: MissionState): string {
  const topRisk = mission.risks.length > 0
    ? mission.risks.reduce((a, b) => a.score > b.score ? a : b)
    : null
  return `SOS#ID:${mission.emergencyId}#LOC:${mission.lat.toFixed(4)},${mission.lon.toFixed(4)}#CITY:${mission.city}#NEED:${topRisk ? topRisk.type : 'GENERAL'}#TIME:${new Date().toISOString()}`
}
