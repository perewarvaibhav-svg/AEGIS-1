// Aegis Sentinel - Core Type Definitions (Full Feature Set)

export const DISASTER_TYPES = [
  'Flood', 'Heatwave', 'Cyclone', 'Drought', 'Landslide',
  'Wildfire', 'Avalanche', 'Seismic', 'Tsunami', 'Volcano'
] as const

export type DisasterType = typeof DISASTER_TYPES[number]

export interface RiskScore {
  type: DisasterType
  score: number
  trend: number
  confidence: 'HIGH' | 'MEDIUM' | 'LOW'
  color: string
  explanation?: string
  contributions?: Record<string, number>
}

export interface WeatherData {
  temp: number
  feelsLike?: number
  pressure: number
  humidity: number
  windSpeed: number
  windDeg: number
  visibility: number
  aqi: number
  uv: number
  clouds?: number
  dewPoint?: number
  sunrise: string
  sunset: string
  localTime: string
  description: string
  status: 'LIVE' | 'DEMO' | 'FALLBACK'
}

export interface SeismicData {
  maxMag: number
  count: number
  earthquakes: {
    lat: number
    lon: number
    magnitude: number
    distanceKm: number
    place?: string
    time?: number
  }[]
  status: 'LIVE' | 'FALLBACK'
}

export interface FireData {
  count: number
  points: { lat: number; lon: number; brightness?: number; confidence?: string }[]
  status: 'LIVE' | 'DEMO' | 'FALLBACK'
}

export interface SentinelData {
  ndvi?: number
  floodSignal?: boolean
  sarAvailable?: boolean
  status: 'LIVE' | 'DEMO' | 'FALLBACK'
}

export interface MosdacData {
  sst?: number
  soilMoisture?: number
  tirBrightness?: number
  status: 'LIVE' | 'DEMO' | 'FALLBACK'
}

export interface MissionContext {
  city: string
  lat: number
  lon: number
  weather: WeatherData
  seismic: SeismicData
  fires: FireData
  sentinel?: SentinelData
  mosdac?: MosdacData
  risks: RiskScore[]
  role: string
  timestamp: string
}

export interface ForecastPoint {
  time: string
  temp: number
  humidity: number
  pressure: number
  windSpeed: number
}

export interface CascadeWarning {
  severity: 'critical' | 'high' | 'medium'
  title: string
  description: string
  chain?: string
}

export interface CasualtyProjection {
  withoutPrecautions: number
  withPrecautions: number
  dropPercentage: number
  dominantRisk: string
  affectedPop: number
}

// Tactical timeline points
export interface TacticalTimelinePoint {
  label: string
  hours: number
  risks: Record<string, number>
  severity: 'low' | 'medium' | 'high' | 'critical'
}

// 7-day strategic forecast
export interface StrategicForecast {
  day: string
  highRiskAgent: string
  avgTemp: number
  confidence: number
  riskLevel: number
}

// Community Aid Network
export interface AidEntry {
  id: string
  type: 'offer' | 'request'
  resource: string
  description: string
  lat: number
  lon: number
  timestamp: string
  contact?: string
}

// Community Reports
export interface CommunityReport {
  id: string
  hazardType: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  observations: string
  lat: number
  lon: number
  timestamp: string
}

// Infrastructure markers
export interface InfrastructureMarker {
  type: 'hospital' | 'shelter' | 'fire_station' | 'rescue_hq' | 'mobile_clinic'
  name: string
  distance: string
  status: 'operational' | 'limited' | 'offline'
  lat: number
  lon: number
}

// System health
export interface SystemHealth {
  source: string
  status: 'LIVE' | 'DEMO' | 'FALLBACK' | 'OFFLINE'
  lastSync?: string
}

// Session data for persistence
export interface SessionData {
  id: string
  title: string
  city: string
  lat: number
  lon: number
  role: string
  emergencyId: string
  createdAt: string
  updatedAt: string
  chatHistory: Array<{ role: string; content: string; timestamp: string }>
}

// Linked device
export interface LinkedDevice {
  phone: string
  countryCode: string
  linked: boolean
}

// Damage assessment
export interface DamageAssessment {
  imageUrl?: string
  crackWidth?: string
  material?: string
  structuralIntegrity?: string
  confidenceScore?: number
  analysis?: string
}

// Threat response checklist
export interface ThreatChecklist {
  id: string
  label: string
  checked: boolean
}

export const RISK_THRESHOLDS = {
  CRITICAL: 75,
  HIGH: 65,
  MEDIUM: 40,
  LOW: 15,
} as const

export const RISK_COLORS: Record<DisasterType, string> = {
  Flood: '#3b82f6',
  Heatwave: '#f97316',
  Cyclone: '#6366f1',
  Drought: '#eab308',
  Landslide: '#92400e',
  Wildfire: '#ef4444',
  Avalanche: '#60a5fa',
  Seismic: '#991b1b',
  Tsunami: '#0ea5e9',
  Volcano: '#dc2626',
}

export const SEISMIC_ZONES: [number, number, number, number][] = [
  [35, 45, 135, 145],
  [-10, 10, -85, -70],
  [30, 40, -125, -115],
  [23, 37, 68, 98],     // Indian subcontinent zone
  [0, 15, 120, 130],    // Southeast Asia
]

export const ROLE_OPTIONS = [
  'General User',
  'Farmer/Agricultural Worker',
  'Transportation/Driver',
  'Student',
  'Emergency Responder',
  'Healthcare Worker',
  'Construction Worker',
  'Elderly Person',
  'Parent with Children',
  'Business Owner',
] as const

// Country codes for device linking
export const COUNTRY_CODES: Record<string, string> = {
  'India': '+91', 'USA': '+1', 'UK': '+44', 'Australia': '+61', 'Japan': '+81',
  'Germany': '+49', 'France': '+33', 'Canada': '+1', 'Brazil': '+55', 'China': '+86',
  'South Korea': '+82', 'Russia': '+7', 'Mexico': '+52', 'Indonesia': '+62',
  'Pakistan': '+92', 'Bangladesh': '+880', 'Nigeria': '+234', 'Philippines': '+63',
  'Turkey': '+90', 'Thailand': '+66', 'Italy': '+39', 'Spain': '+34',
  'UAE': '+971', 'Saudi Arabia': '+966', 'South Africa': '+27', 'Nepal': '+977',
  'Sri Lanka': '+94', 'Myanmar': '+95', 'Vietnam': '+84', 'Malaysia': '+60',
}

// Indian languages
export const INDIAN_LANGUAGES: Record<string, string> = {
  'English': 'en', 'Hindi': 'hi', 'Bengali': 'bn', 'Telugu': 'te',
  'Tamil': 'ta', 'Marathi': 'mr', 'Gujarati': 'gu', 'Kannada': 'kn',
  'Malayalam': 'ml', 'Odia': 'or', 'Punjabi': 'pa', 'Urdu': 'ur',
  'Assamese': 'as', 'Maithili': 'mai', 'Sanskrit': 'sa', 'Kashmiri': 'ks',
  'Nepali': 'ne', 'Sindhi': 'sd', 'Konkani': 'kok', 'Dogri': 'doi',
  'Manipuri': 'mni', 'Bodo': 'brx',
}

// Global languages
export const GLOBAL_LANGUAGES: Record<string, string> = {
  'English': 'en', 'Spanish': 'es', 'French': 'fr', 'German': 'de',
  'Chinese': 'zh', 'Japanese': 'ja', 'Korean': 'ko', 'Russian': 'ru',
  'Arabic': 'ar', 'Portuguese': 'pt', 'Italian': 'it', 'Dutch': 'nl',
  'Turkish': 'tr', 'Thai': 'th', 'Vietnamese': 'vi', 'Indonesian': 'id',
  'Malay': 'ms', 'Swahili': 'sw', 'Persian': 'fa',
}

// AEC Test Harness scenarios
export const TEST_SCENARIOS: Record<string, { lat: number; lon: number; city: string; desc: string }> = {
  'Delhi Flood': { lat: 28.6139, lon: 77.209, city: 'New Delhi', desc: 'Monsoon flood scenario' },
  'Odisha Cyclone': { lat: 20.2961, lon: 85.8245, city: 'Bhubaneswar', desc: 'Category 4 cyclone' },
  'Tokyo Seismic': { lat: 35.6762, lon: 139.6503, city: 'Tokyo', desc: 'Magnitude 7.2 earthquake' },
  'Phoenix Heatwave': { lat: 33.4484, lon: -112.074, city: 'Phoenix', desc: 'Extreme heat 48C+' },
  'Mumbai Monsoon': { lat: 19.076, lon: 72.8777, city: 'Mumbai', desc: 'Heavy rainfall flooding' },
  'California Wildfire': { lat: 34.0522, lon: -118.2437, city: 'Los Angeles', desc: 'Wildfire corridor' },
}

// Infrastructure types for emergency locator
export const INFRASTRUCTURE_TYPES = [
  { type: 'hospital', icon: 'Hospital', label: 'Medical Facility', color: '#ef4444' },
  { type: 'shelter', icon: 'Home', label: 'Emergency Shelter', color: '#3b82f6' },
  { type: 'fire_station', icon: 'Flame', label: 'Fire Station', color: '#f97316' },
  { type: 'rescue_hq', icon: 'Shield', label: 'Rescue HQ', color: '#10b981' },
  { type: 'mobile_clinic', icon: 'Truck', label: 'Mobile Clinic', color: '#a855f7' },
] as const

// Survival kit items by threat type
export const SURVIVAL_KIT_ITEMS: Record<string, string[]> = {
  Flood: ['Life jacket or flotation device', 'Waterproof bags for documents', 'Portable water filter', 'Rope (50ft minimum)', 'Waterproof flashlight', 'Whistle for signaling'],
  Heatwave: ['Electrolyte packets', 'UV-protective clothing', 'Cooling towels', 'Portable fan (battery)', 'SPF 50+ sunscreen', 'Insulated water bottle (2L+)'],
  Cyclone: ['Battery-powered radio', 'Heavy-duty tarps', 'Reinforced first aid kit', 'Non-perishable food (72h)', 'Multi-tool', 'Emergency blankets'],
  Earthquake: ['Hard hat / helmet', 'Heavy-duty gloves', 'Pry bar for debris', 'Dust masks (N95)', 'Emergency whistle', 'Portable fire extinguisher'],
  Wildfire: ['N95/P100 respirator masks', 'Fire-resistant blanket', 'Goggles (sealed)', 'Long-sleeve fire-resistant clothing', 'Emergency escape map', 'Headlamp with extra batteries'],
  Landslide: ['Helmet with headlamp', 'Sturdy boots', 'Emergency whistle', 'Climbing rope', 'First aid kit with splints', 'High-visibility vest'],
  Tsunami: ['Life jacket', 'Waterproof emergency radio', 'Elevation map of area', 'Waterproof document bag', 'Emergency food (waterproof)', 'Signal mirror and flare'],
  Drought: ['Water purification tablets', 'Collapsible water containers', 'Moisture-wicking clothing', 'Sunscreen and lip balm', 'Electrolyte mix', 'Shade shelter material'],
  Avalanche: ['Avalanche beacon/transceiver', 'Probe and shovel', 'Insulated emergency bivvy', 'Hand/toe warmers', 'High-calorie emergency food', 'Signal whistle'],
  Volcano: ['Gas mask with filters', 'Sealed goggles', 'Long-sleeve protective clothing', 'Emergency radio', 'Water supply (72h)', 'Ash-resistant vehicle cover'],
}
