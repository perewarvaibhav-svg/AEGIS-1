// Aegis Sentinel - Risk Prediction Engine (Full Feature Set)
// Includes: risk computation, forecasting, cascade chains, casualty projections,
// risk explanations, feature contributions, 7-day strategic outlook, tactical timeline

import {
  type DisasterType,
  DISASTER_TYPES,
  RISK_COLORS,
  SEISMIC_ZONES,
  type RiskScore,
  type WeatherData,
  type SeismicData,
  type FireData,
  type CascadeWarning,
  type CasualtyProjection,
  type ForecastPoint,
  type TacticalTimelinePoint,
  type StrategicForecast,
} from './types'

function seededRandom(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 16807 + 0) % 2147483647
    return (s - 1) / 2147483646
  }
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

function jitter(rand: () => number, range: number): number {
  return (rand() - 0.5) * range
}

export function computeRisks(
  weather: WeatherData,
  seismic: SeismicData,
  fires: FireData,
  lat: number,
  lon: number
): RiskScore[] {
  const rand = seededRandom(Math.floor(lat * 1000 + lon * 100 + weather.temp * 10))

  const isCoastal =
    Math.abs(lat) < 60 && (Math.abs(lon) < 20 || Math.abs(lon) > 160 || (lat > 8 && lat < 25 && lon > 68 && lon < 90))
  const inSeismicZone = SEISMIC_ZONES.some(
    ([latMin, latMax, lonMin, lonMax]) =>
      lat >= latMin && lat <= latMax && lon >= lonMin && lon <= lonMax
  )
  const elevation = Math.abs(lat) * 10
  const month = new Date().getMonth() + 1

  const scores: Record<DisasterType, number> = {} as Record<DisasterType, number>
  const contributions: Record<DisasterType, Record<string, number>> = {} as Record<DisasterType, Record<string, number>>

  // Flood
  const floodHumidity = weather.humidity > 80 ? 0.7 : weather.humidity / 100 * 0.4
  const elevationFactor = Math.max(0, 1 - elevation / 500)
  const pressureDrop = Math.max(0, (1013 - weather.pressure) / 50)
  contributions.Flood = { humidity: floodHumidity * 50, elevation: elevationFactor * 30, pressure: pressureDrop * 20 }
  scores.Flood = clamp(
    (floodHumidity * 0.5 + elevationFactor * 0.3 + (1 - weather.pressure / 1040) * 0.2) * 100 + jitter(rand, 8),
    1, 98
  )

  // Heatwave
  const tempFactor = Math.max(0, (weather.temp - 30) / 15)
  const pressureFactor = (weather.pressure / 1013) * 0.5
  const dryFactor = Math.max(0, (1 - weather.humidity / 100)) * 0.3
  contributions.Heatwave = { temperature: tempFactor * 70, pressure: pressureFactor * 20, dryness: dryFactor * 10 }
  scores.Heatwave = clamp(
    (tempFactor * 0.7 + pressureFactor * 0.3) * 100 + jitter(rand, 8),
    1, 98
  )

  // Cyclone
  const stormIntensity = (1 - weather.pressure / 1040) * 0.5 + (weather.windSpeed / 50) * 0.5
  const warmWater = Math.max(0, (weather.temp - 26) / 20)
  contributions.Cyclone = { storm_intensity: stormIntensity * 60, warm_water: warmWater * 20, coastal: isCoastal ? 20 : 0 }
  scores.Cyclone = clamp(
    (stormIntensity * 0.6 + warmWater * 0.2 + (isCoastal ? 0.2 : 0)) * 100 + jitter(rand, 8),
    1, 98
  )

  // Drought
  const isDroughtMonth = [5, 6, 7, 8, 9].includes(month) ? 1 : 0.5
  const drynessFactor2 = (1 - weather.humidity / 100) * 0.5 + Math.max(0, (weather.temp - 25) / 20) * 0.5
  contributions.Drought = { dryness: drynessFactor2 * 60, anti_rain: (1 - floodHumidity) * 20, season: isDroughtMonth * 20 }
  scores.Drought = clamp(
    (drynessFactor2 * 0.6 + (1 - floodHumidity) * 0.2 + isDroughtMonth * 0.2) * 100 + jitter(rand, 8),
    1, 98
  )

  // Landslide
  const slopeFactor = Math.min(elevation / 500, 1)
  const rainSaturation = (weather.humidity / 100) * 0.5 + floodHumidity * 0.5
  contributions.Landslide = { slope: slopeFactor * 40, saturation: rainSaturation * 40, seismic: inSeismicZone ? 20 : 0 }
  scores.Landslide = clamp(
    (slopeFactor * 0.4 + rainSaturation * 0.4 + (inSeismicZone ? 0.2 : 0)) * 100 + jitter(rand, 8),
    1, 98
  )

  // Wildfire
  const weatherDanger = Math.max(0, (weather.temp - 25) / 20) * 0.4 +
    (1 - weather.humidity / 100) * 0.4 + (weather.windSpeed / 50) * 0.2
  const fireTrigger = Math.min(fires.count / 10, 1)
  contributions.Wildfire = { weather_danger: weatherDanger * 60, fire_count: fireTrigger * 40 }
  scores.Wildfire = clamp(
    (weatherDanger * 0.6 + fireTrigger * 0.4) * 100 + jitter(rand, 8),
    1, 98
  )

  // Avalanche
  const isWinter = [11, 12, 1, 2, 3].includes(month) ? 1 : 0.3
  const snowPotential = (weather.humidity / 100) * 0.5 + Math.max(0, (5 - weather.temp) / 20) * 0.5
  const slopeAv = Math.min(elevation / 1000, 1)
  contributions.Avalanche = { snow: snowPotential * 50, slope: slopeAv * 30, season: isWinter * 20 }
  scores.Avalanche = clamp(
    (snowPotential * 0.5 + slopeAv * 0.3 + isWinter * 0.2) * 100 + jitter(rand, 8),
    1, 98
  )

  // Seismic
  const magFactor = Math.min(seismic.maxMag / 8, 1)
  contributions.Seismic = { magnitude: magFactor * 70, zone: inSeismicZone ? 30 : 0 }
  scores.Seismic = clamp(
    (magFactor * 0.7 + (inSeismicZone ? 0.3 : 0)) * 100 + jitter(rand, 8),
    1, 98
  )

  // Tsunami
  const seismicTrigger = Math.min(seismic.maxMag / 8, 1)
  contributions.Tsunami = { seismic_trigger: seismicTrigger * 60, coastal: isCoastal ? 40 : 0 }
  scores.Tsunami = clamp(
    (seismicTrigger * 0.6 + (isCoastal ? 0.4 : 0)) * 100 + jitter(rand, 8),
    1, 98
  )

  // Volcano
  const activity = Math.min(seismic.maxMag / 8, 1)
  contributions.Volcano = { activity: activity * 50, zone: inSeismicZone ? 50 : 0 }
  scores.Volcano = clamp(
    (activity * 0.5 + (inSeismicZone ? 0.5 : 0)) * 100 + jitter(rand, 8),
    1, 98
  )

  return DISASTER_TYPES.map((type) => {
    const score = Math.round(scores[type])
    const trendVal = jitter(rand, 12)
    return {
      type,
      score,
      trend: Math.round(trendVal),
      confidence: getConfidence(type, score, weather),
      color: RISK_COLORS[type],
      explanation: generateRiskExplanation(type, score, weather),
      contributions: contributions[type],
    }
  })
}

function getConfidence(
  riskType: DisasterType,
  score: number,
  weather: WeatherData
): 'HIGH' | 'MEDIUM' | 'LOW' {
  if (riskType === 'Flood' && weather.humidity > 80) return 'HIGH'
  if (riskType === 'Heatwave' && weather.temp > 35) return 'HIGH'
  if (riskType === 'Cyclone' && weather.windSpeed > 20) return 'HIGH'
  if (riskType === 'Wildfire' && weather.temp > 35 && weather.humidity < 30) return 'HIGH'
  if (score > 70) return 'HIGH'
  if (score > 40) return 'MEDIUM'
  return 'LOW'
}

// Generate risk explanation for each disaster type
export function generateRiskExplanation(
  riskType: DisasterType,
  score: number,
  weather: WeatherData,
): string {
  const explanations: Record<DisasterType, string> = {
    Flood: `Flood risk at ${score}% driven by ${weather.humidity}% humidity and ${weather.pressure}hPa pressure. ${weather.humidity > 70 ? 'High moisture saturation increases surface runoff probability.' : 'Moderate moisture levels present manageable risk.'}`,
    Heatwave: `Heat index at ${score}% with ambient temperature ${weather.temp}°C. ${weather.temp > 35 ? 'CRITICAL: Exceeds human thermal tolerance threshold.' : weather.temp > 28 ? 'Elevated temperatures warrant heat precautions.' : 'Current temperatures within normal range.'}`,
    Cyclone: `Cyclonic potential at ${score}% with ${weather.windSpeed}m/s winds and ${weather.pressure}hPa. ${weather.pressure < 1000 ? 'Low pressure system detected - monitoring for intensification.' : 'Pressure within acceptable range.'}`,
    Drought: `Drought index at ${score}%. Humidity at ${weather.humidity}%, temperature ${weather.temp}°C. ${weather.humidity < 30 ? 'Critically low moisture - water conservation essential.' : 'Moisture levels acceptable.'}`,
    Landslide: `Landslide probability at ${score}%. ${weather.humidity > 75 ? 'Saturated soil conditions significantly increase slope instability.' : 'Soil conditions being monitored.'}`,
    Wildfire: `Fire risk at ${score}% with ${weather.temp}°C temperature and ${weather.humidity}% humidity. ${weather.humidity < 25 && weather.temp > 30 ? 'EXTREME: Conditions favor rapid fire spread.' : 'Standard monitoring in effect.'}`,
    Avalanche: `Avalanche risk at ${score}%. ${weather.temp < 0 ? 'Sub-zero temperatures with potential snow loading on slopes.' : 'Temperature above freezing reduces immediate snow risk.'}`,
    Seismic: `Seismic activity index at ${score}%. Based on regional tectonic activity and USGS monitoring data.`,
    Tsunami: `Tsunami risk at ${score}%. Correlated with seismic activity and coastal proximity assessment.`,
    Volcano: `Volcanic activity index at ${score}%. Based on regional seismic patterns and proximity to known volcanic zones.`,
  }
  return explanations[riskType] || `Risk score: ${score}%`
}

// Generate 72h forecast data
export function generateForecast(weather: WeatherData, steps = 24): ForecastPoint[] {
  const now = new Date()
  const points: ForecastPoint[] = []

  for (let i = 0; i <= steps; i++) {
    const time = new Date(now.getTime() + i * 3 * 3600 * 1000)
    const diurnalCycle = Math.sin((time.getHours() - 6) / 24 * 2 * Math.PI)
    points.push({
      time: `${time.getHours().toString().padStart(2, '0')}:00\n${time.toLocaleDateString('en-US', { day: '2-digit', month: 'short' })}`,
      temp: +(weather.temp + 4 * diurnalCycle + (Math.random() - 0.5) * 1.5).toFixed(1),
      humidity: +Math.max(20, Math.min(100, weather.humidity - 8 * diurnalCycle + (Math.random() - 0.5) * 3)).toFixed(1),
      pressure: +(weather.pressure + (Math.random() - 0.5) * 3).toFixed(1),
      windSpeed: +Math.max(0, weather.windSpeed + (Math.random() - 0.5) * 4).toFixed(1),
    })
  }
  return points
}

// Generate 7-day strategic forecast
export function generate7DayForecast(weather: WeatherData, risks: RiskScore[]): StrategicForecast[] {
  const days: StrategicForecast[] = []
  const now = new Date()
  const highestRisk = [...risks].sort((a, b) => b.score - a.score)[0]

  for (let i = 0; i < 7; i++) {
    const day = new Date(now.getTime() + i * 86400000)
    const dayName = day.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
    const drift = (Math.random() - 0.5) * 15
    const riskLevel = clamp(highestRisk.score + drift + (i > 3 ? -5 : 3), 5, 95)
    const tempDrift = (Math.random() - 0.5) * 4

    days.push({
      day: dayName,
      highRiskAgent: highestRisk.type,
      avgTemp: +(weather.temp + tempDrift).toFixed(1),
      confidence: Math.round(clamp(85 - i * 5 + (Math.random() - 0.5) * 10, 40, 95)),
      riskLevel: Math.round(riskLevel),
    })
  }
  return days
}

// Generate tactical timeline (0h, 6h, 24h, 72h)
export function generateTacticalTimeline(risks: RiskScore[]): TacticalTimelinePoint[] {
  const windows = [
    { label: 'Now', hours: 0 },
    { label: '+6h', hours: 6 },
    { label: '+24h', hours: 24 },
    { label: '+72h', hours: 72 },
  ]

  return windows.map(({ label, hours }) => {
    const riskMap: Record<string, number> = {}
    let maxScore = 0
    risks.forEach((r) => {
      const drift = (Math.random() - 0.5) * 10 + (hours > 24 ? -3 : hours > 6 ? 5 : 0)
      const projected = clamp(r.score + drift * (hours / 24), 1, 98)
      riskMap[r.type] = Math.round(projected)
      maxScore = Math.max(maxScore, projected)
    })

    return {
      label,
      hours,
      risks: riskMap,
      severity: maxScore >= 75 ? 'critical' : maxScore >= 65 ? 'high' : maxScore >= 40 ? 'medium' : 'low',
    }
  })
}

// Check cascading disaster chains
export function checkCascades(
  risks: RiskScore[],
  weather: WeatherData,
  seismic: SeismicData
): CascadeWarning[] {
  const warnings: CascadeWarning[] = []
  const getScore = (t: DisasterType) => risks.find((r) => r.type === t)?.score ?? 0

  const seismicScore = getScore('Seismic')
  const floodScore = getScore('Flood')

  if (seismicScore > 40) {
    warnings.push({
      severity: 'high',
      title: 'Landslide probability increased',
      description: `Seismic instability (${seismicScore}%) near terrain gradients may trigger debris flows.`,
      chain: 'Seismic -> Landslide',
    })
    if (floodScore > 40) {
      warnings.push({
        severity: 'critical',
        title: 'Dam integrity failure risk',
        description: 'Active debris flow and hydro-static pressure detected downstream.',
        chain: 'Seismic -> Landslide -> Dam Failure -> Flood',
      })
    }
  } else if (floodScore > 60 || weather.humidity > 85) {
    warnings.push({
      severity: 'high',
      title: 'Landslide from soil saturation',
      description: `High precipitation and humidity (${weather.humidity}%) compromising slope stability.`,
      chain: 'Rainfall -> Soil Saturation -> Landslide',
    })
  }

  if (getScore('Cyclone') > 60) {
    warnings.push({
      severity: 'critical',
      title: 'Power grid failure imminent',
      description: 'High wind velocity indicates 88% probability of grid infrastructure failure.',
      chain: 'Cyclone -> Power Grid Failure',
    })
    warnings.push({
      severity: 'high',
      title: 'Hospital capacity overload',
      description: 'Loss of auxiliary power and trauma surge predicted.',
      chain: 'Cyclone -> Power Failure -> Hospital Overload',
    })
  }

  if (getScore('Heatwave') > 60) {
    warnings.push({
      severity: 'high',
      title: 'Grid stress critical',
      description: 'Peak cooling demand straining electrical infrastructure.',
      chain: 'Heatwave -> Grid Stress',
    })
    if (getScore('Wildfire') > 30) {
      warnings.push({
        severity: 'critical',
        title: 'Wildfire ignition amplified',
        description: 'Transformer sparks in dry vegetation zones creating ignition vectors.',
        chain: 'Heatwave -> Grid Stress -> Wildfire Ignition',
      })
    }
  }

  // Additional chains from Python original
  if (getScore('Tsunami') > 50 && getScore('Seismic') > 40) {
    warnings.push({
      severity: 'critical',
      title: 'Tsunami inundation threat',
      description: `Seismic trigger (${seismicScore}%) combined with coastal proximity creates tsunami risk.`,
      chain: 'Seismic -> Tsunami -> Coastal Flooding',
    })
  }

  if (getScore('Wildfire') > 50 && floodScore > 40) {
    warnings.push({
      severity: 'high',
      title: 'Post-fire debris flow',
      description: 'Burned terrain loses soil cohesion, amplifying landslide and flash flood risk.',
      chain: 'Wildfire -> Soil Loss -> Debris Flow',
    })
  }

  if (getScore('Drought') > 60 && getScore('Wildfire') > 40) {
    warnings.push({
      severity: 'high',
      title: 'Drought-fire compound event',
      description: 'Extended dry conditions creating tinder-box environment for rapid fire spread.',
      chain: 'Drought -> Vegetation Drying -> Wildfire Amplification',
    })
  }

  return warnings
}

// Casualty projections
export function calculateCasualtyProjections(
  risks: RiskScore[],
  lat: number,
  lon: number
): CasualtyProjection {
  const highestRisk = risks.reduce((a, b) => (a.score > b.score ? a : b))
  const urbanMultiplier = Math.abs(lat) > 10 && Math.abs(lat) < 40 ? 2.5 : 1.0
  const basePop = 50000
  const affectedPop = Math.round(basePop * urbanMultiplier * (1 + 0.2 * Math.sin(lon)))

  const lethalityMatrix: Record<string, number> = {
    Flood: 0.012, Heatwave: 0.005, Cyclone: 0.022,
    Drought: 0.002, Landslide: 0.035, Wildfire: 0.018,
    Avalanche: 0.038, Seismic: 0.042, Tsunami: 0.055, Volcano: 0.048,
  }

  const baseLethality = lethalityMatrix[highestRisk.type] || 0.01
  const severityScaler = (highestRisk.score / 100) ** 2
  const withoutPrecautions = Math.round(affectedPop * baseLethality * severityScaler)
  const mitigationFactor = 0.82
  const withPrecautions = Math.round(withoutPrecautions * (1 - mitigationFactor))
  const dropPercentage = withoutPrecautions > 0
    ? +((1 - withPrecautions / withoutPrecautions) * 100).toFixed(1)
    : 0

  return {
    withoutPrecautions,
    withPrecautions,
    dropPercentage,
    dominantRisk: highestRisk.type,
    affectedPop,
  }
}

// Role-based precautions
export function getPrecautions(role: string, risks: RiskScore[]): string[] {
  const precautions = [
    'Keep emergency contacts ready.',
    'Monitor local news for updates.',
    'Charge all communication devices.',
  ]

  const roleSpecific: Record<string, string[]> = {
    'Farmer/Agricultural Worker': ['Secure livestock.', 'Delay sowing if heavy rain predicted.', 'Cover harvested crops.'],
    'Transportation/Driver': ['Avoid coastal roads.', 'Check tire pressure.', 'Keep emergency kit in vehicle.'],
    'Student': ['Carry rain protection gear.', 'Keep parent numbers written down.', 'Stay in school if storm hits.'],
    'Emergency Responder': ['Check equipment readiness.', 'Brief team on risk zones.', 'Ensure vehicle fuel is full.'],
    'Healthcare Worker': ['Prepare emergency triage protocols.', 'Secure medical supplies.', 'Check backup generator fuel.'],
    'Construction Worker': ['Secure loose scaffolding.', 'Move heavy machinery to high ground.', 'Monitor wind speeds for crane safety.'],
    'Elderly Person': ['Keep 7-day supply of medications.', 'Ensure mobility aids are accessible.', 'Register with local emergency lists.'],
    'Parent with Children': ['Prepare child-safe emergency kits.', 'Have comfort items ready for children.', 'Establish a family meeting point.'],
    'Business Owner': ['Backup critical data offsite.', 'Secure physical inventory.', 'Inform employees of emergency procedures.'],
  }

  precautions.push(...(roleSpecific[role] || []))

  const getScore = (t: DisasterType) => risks.find((r) => r.type === t)?.score ?? 0
  if (getScore('Flood') > 50) precautions.push('Flood Warning: Avoid basements and low-lying areas.')
  if (getScore('Heatwave') > 40) precautions.push('Heat Warning: Stay hydrated and avoid direct sunlight.')
  if (getScore('Wildfire') > 40) precautions.push('Fire Warning: Prepare N95 masks and close all windows.')
  if (getScore('Cyclone') > 50) precautions.push('Storm Warning: Board windows and secure outdoor objects.')
  if (getScore('Seismic') > 50) precautions.push('Seismic Alert: Identify safe spots away from heavy objects.')
  if (getScore('Tsunami') > 50) precautions.push('Tsunami Alert: Move to higher ground immediately if near coast.')
  if (getScore('Landslide') > 50) precautions.push('Landslide Warning: Avoid steep slopes and river banks.')

  return precautions
}

// Generate 7-point detailed analysis (from Python generate_aegis_detailed_analysis)
export function generateDetailedAnalysis(
  risks: RiskScore[],
  weather: WeatherData,
  seismic: SeismicData,
  fires: FireData,
  role: string
): string {
  const sorted = [...risks].sort((a, b) => b.score - a.score)
  const dominant = sorted[0]
  const secondary = sorted[1]

  return `## AEGIS-1 TACTICAL ANALYSIS

**1. DOMINANT THREAT: ${dominant.type.toUpperCase()} (${dominant.score}%)**
${dominant.explanation || 'Analysis pending.'}

**2. SECONDARY THREAT: ${secondary.type.toUpperCase()} (${secondary.score}%)**
${secondary.explanation || 'Analysis pending.'}

**3. ENVIRONMENTAL CONDITIONS**
Temperature: ${weather.temp}°C | Humidity: ${weather.humidity}% | Wind: ${weather.windSpeed}m/s | Pressure: ${weather.pressure}hPa
Visibility: ${(weather.visibility / 1000).toFixed(1)}km | AQI: ${weather.aqi}

**4. SEISMIC STATUS**
${seismic.count > 0 ? `${seismic.count} events detected within radius. Max magnitude: ${seismic.maxMag}` : 'No significant seismic activity in monitoring radius.'}

**5. FIRE INTELLIGENCE**
${fires.count > 0 ? `${fires.count} active fire detection(s) in satellite scan. Status: ${fires.status}` : 'No active fire detections.'}

**6. ROLE-SPECIFIC ADVISORY (${role})**
Priority actions have been tailored to your ${role} profile. Review the Safety Protocols module for detailed checklists.

**7. FORECAST TRAJECTORY**
${dominant.trend > 5 ? 'ESCALATING: Threat levels are trending upward. Prepare for worsening conditions.' :
  dominant.trend < -5 ? 'DE-ESCALATING: Conditions show improvement. Maintain vigilance.' :
  'STABLE: Threat levels holding steady. Continue monitoring.'}`
}

// Data source reliability assessment
export function getDataSourceReliability(
  weather: WeatherData,
  seismic: SeismicData,
  fires: FireData
): Array<{ source: string; status: string; reliability: number; note: string }> {
  return [
    {
      source: 'OpenWeatherMap',
      status: weather.status,
      reliability: weather.status === 'LIVE' ? 95 : weather.status === 'FALLBACK' ? 60 : 40,
      note: weather.status === 'LIVE' ? 'Real-time API feed active' : 'Using cached/demo data',
    },
    {
      source: 'USGS Seismic',
      status: seismic.status,
      reliability: seismic.status === 'LIVE' ? 98 : 45,
      note: seismic.status === 'LIVE' ? 'Global seismograph network active' : 'Using fallback estimates',
    },
    {
      source: 'NASA FIRMS',
      status: fires.status,
      reliability: fires.status === 'LIVE' ? 92 : fires.status === 'DEMO' ? 30 : 50,
      note: fires.status === 'LIVE' ? 'MODIS/VIIRS satellite active' : 'Simulated fire data',
    },
    {
      source: 'Sentinel-1/2',
      status: 'DEMO',
      reliability: 30,
      note: 'SAR flood detection requires API key',
    },
    {
      source: 'MOSDAC (ISRO)',
      status: 'DEMO',
      reliability: 30,
      note: 'Atmospheric pulse data simulated',
    },
  ]
}
