// Aegis Sentinel - Prediction Review & Accuracy Store
// Inspired by "Where is my Train" crowdsourced verification model
// Users can flag predictions as ACCURATE or INACCURATE, building a trust score

export interface PredictionReview {
  id: string
  riskType: string
  predictedScore: number
  timestamp: string
  location: { lat: number; lon: number; city: string }
  // User verdict
  verdict: 'accurate' | 'inaccurate' | 'pending'
  userNote?: string
  // Actual observed outcome (reported by user)
  actualSeverity?: 'none' | 'minor' | 'moderate' | 'severe' | 'catastrophic'
  actualDescription?: string
  // ML feedback signal
  confidenceAtPrediction: 'HIGH' | 'MEDIUM' | 'LOW'
  weatherAtPrediction?: {
    temp: number
    humidity: number
    windSpeed: number
    pressure: number
  }
}

export interface AccuracyStats {
  totalReviews: number
  accurateCount: number
  inaccurateCount: number
  pendingCount: number
  accuracyRate: number // percentage
  byRiskType: Record<string, { accurate: number; inaccurate: number; total: number; rate: number }>
  recentTrend: 'improving' | 'declining' | 'stable'
  trustScore: number // 0-100 composite trust score
}

// In-browser store
const STORAGE_KEY = 'aegis_prediction_reviews'

export function getAllReviews(): PredictionReview[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveReviews(reviews: PredictionReview[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews))
  } catch { /* silent */ }
}

export function addReview(review: PredictionReview): void {
  const reviews = getAllReviews()
  reviews.push(review)
  // Keep last 200 reviews max
  if (reviews.length > 200) reviews.splice(0, reviews.length - 200)
  saveReviews(reviews)
}

export function updateReviewVerdict(
  reviewId: string,
  verdict: 'accurate' | 'inaccurate',
  actualSeverity?: PredictionReview['actualSeverity'],
  userNote?: string,
  actualDescription?: string,
): void {
  const reviews = getAllReviews()
  const review = reviews.find((r) => r.id === reviewId)
  if (review) {
    review.verdict = verdict
    if (actualSeverity) review.actualSeverity = actualSeverity
    if (userNote) review.userNote = userNote
    if (actualDescription) review.actualDescription = actualDescription
    saveReviews(reviews)
  }
}

export function getAccuracyStats(): AccuracyStats {
  const reviews = getAllReviews()
  const reviewed = reviews.filter((r) => r.verdict !== 'pending')
  const accurateCount = reviewed.filter((r) => r.verdict === 'accurate').length
  const inaccurateCount = reviewed.filter((r) => r.verdict === 'inaccurate').length
  const pendingCount = reviews.filter((r) => r.verdict === 'pending').length
  const totalReviews = reviews.length

  // By risk type breakdown
  const byRiskType: AccuracyStats['byRiskType'] = {}
  for (const review of reviews) {
    if (!byRiskType[review.riskType]) {
      byRiskType[review.riskType] = { accurate: 0, inaccurate: 0, total: 0, rate: 0 }
    }
    byRiskType[review.riskType].total++
    if (review.verdict === 'accurate') byRiskType[review.riskType].accurate++
    if (review.verdict === 'inaccurate') byRiskType[review.riskType].inaccurate++
  }
  for (const key of Object.keys(byRiskType)) {
    const entry = byRiskType[key]
    const reviewedCount = entry.accurate + entry.inaccurate
    entry.rate = reviewedCount > 0 ? Math.round((entry.accurate / reviewedCount) * 100) : 0
  }

  // Recent trend: compare last 10 vs previous 10
  const last10 = reviewed.slice(-10)
  const prev10 = reviewed.slice(-20, -10)
  const last10Rate = last10.length > 0
    ? last10.filter((r) => r.verdict === 'accurate').length / last10.length
    : 0
  const prev10Rate = prev10.length > 0
    ? prev10.filter((r) => r.verdict === 'accurate').length / prev10.length
    : 0
  const recentTrend: AccuracyStats['recentTrend'] =
    last10Rate > prev10Rate + 0.1 ? 'improving' :
    last10Rate < prev10Rate - 0.1 ? 'declining' : 'stable'

  // Composite trust score (weighted: accuracy 60%, volume 20%, recency 20%)
  const accuracyRate = reviewed.length > 0 ? (accurateCount / reviewed.length) * 100 : 50
  const volumeScore = Math.min(totalReviews / 50, 1) * 100
  const recencyScore = last10Rate * 100
  const trustScore = Math.round(accuracyRate * 0.6 + volumeScore * 0.2 + recencyScore * 0.2)

  return {
    totalReviews,
    accurateCount,
    inaccurateCount,
    pendingCount,
    accuracyRate: Math.round(accuracyRate),
    byRiskType,
    recentTrend,
    trustScore: Math.min(trustScore, 100),
  }
}

// Create a review entry for a risk prediction snapshot
export function createPredictionSnapshot(
  risks: Array<{ type: string; score: number; confidence: 'HIGH' | 'MEDIUM' | 'LOW' }>,
  location: { lat: number; lon: number; city: string },
  weather?: { temp: number; humidity: number; windSpeed: number; pressure: number },
): PredictionReview[] {
  const now = new Date().toISOString()
  // Only snapshot risks above threshold (score > 30) to avoid noise
  return risks
    .filter((r) => r.score > 30)
    .map((r) => ({
      id: `review_${Date.now()}_${r.type}_${Math.random().toString(36).slice(2, 6)}`,
      riskType: r.type,
      predictedScore: r.score,
      timestamp: now,
      location,
      verdict: 'pending' as const,
      confidenceAtPrediction: r.confidence,
      weatherAtPrediction: weather,
    }))
}

// ML-style calibration: compute bias correction factor from historical reviews
export function getCalibrationFactor(riskType: string): number {
  const reviews = getAllReviews().filter(
    (r) => r.riskType === riskType && r.verdict !== 'pending' && r.actualSeverity
  )
  if (reviews.length < 3) return 1.0 // Not enough data

  // Map actual severity to a score
  const severityMap: Record<string, number> = {
    none: 0, minor: 25, moderate: 50, severe: 75, catastrophic: 100,
  }

  let totalBias = 0
  for (const review of reviews) {
    const actual = severityMap[review.actualSeverity || 'none'] || 0
    const predicted = review.predictedScore
    totalBias += (actual - predicted) / Math.max(predicted, 1)
  }

  const avgBias = totalBias / reviews.length
  // Clamp correction factor between 0.5 and 1.5
  return Math.max(0.5, Math.min(1.5, 1 + avgBias * 0.3))
}

// Get all calibration factors for risk engine feedback
export function getAllCalibrationFactors(): Record<string, number> {
  const types = ['Flood', 'Heatwave', 'Cyclone', 'Drought', 'Landslide', 'Wildfire', 'Avalanche', 'Seismic', 'Tsunami', 'Volcano']
  const factors: Record<string, number> = {}
  for (const t of types) {
    factors[t] = getCalibrationFactor(t)
  }
  return factors
}

export function clearAllReviews(): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch { /* silent */ }
}
