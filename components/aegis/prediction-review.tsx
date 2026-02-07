'use client'

import { useState, useEffect, useCallback } from 'react'
import type { RiskScore } from '@/lib/types'
import {
  getAllReviews,
  addReview,
  updateReviewVerdict,
  getAccuracyStats,
  createPredictionSnapshot,
  getCalibrationFactor,
  clearAllReviews,
  type PredictionReview,
  type AccuracyStats,
} from '@/lib/review-store'
import {
  ThumbsUp,
  ThumbsDown,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Minus,
  Shield,
  AlertTriangle,
  Clock,
  ChevronDown,
  ChevronUp,
  Trash2,
  Target,
  Activity,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Gauge,
} from 'lucide-react'

interface PredictionReviewProps {
  risks: RiskScore[]
  lat: number
  lon: number
  city: string
  weather?: { temp: number; humidity: number; windSpeed: number; pressure: number }
}

const SEVERITY_OPTIONS = [
  { value: 'none', label: 'Nothing happened', color: 'text-primary' },
  { value: 'minor', label: 'Minor effects', color: 'text-yellow-400' },
  { value: 'moderate', label: 'Moderate impact', color: 'text-orange-400' },
  { value: 'severe', label: 'Severe damage', color: 'text-red-400' },
  { value: 'catastrophic', label: 'Catastrophic', color: 'text-red-600' },
] as const

export function PredictionReviewPanel({ risks, lat, lon, city, weather }: PredictionReviewProps) {
  const [reviews, setReviews] = useState<PredictionReview[]>([])
  const [stats, setStats] = useState<AccuracyStats | null>(null)
  const [expandedReview, setExpandedReview] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)
  const [snapshotTaken, setSnapshotTaken] = useState(false)

  const refreshData = useCallback(() => {
    setReviews(getAllReviews())
    setStats(getAccuracyStats())
  }, [])

  useEffect(() => {
    refreshData()
  }, [refreshData])

  const handleSnapshot = useCallback(() => {
    const riskData = risks.map((r) => ({
      type: r.type,
      score: r.score,
      confidence: r.confidence,
    }))
    const snapshots = createPredictionSnapshot(riskData, { lat, lon, city }, weather)
    snapshots.forEach((s) => addReview(s))
    refreshData()
    setSnapshotTaken(true)
    setTimeout(() => setSnapshotTaken(false), 3000)
  }, [risks, lat, lon, city, weather, refreshData])

  const handleVerdict = useCallback(
    (reviewId: string, verdict: 'accurate' | 'inaccurate') => {
      updateReviewVerdict(reviewId, verdict)
      refreshData()
    },
    [refreshData],
  )

  const handleDetailedVerdict = useCallback(
    (
      reviewId: string,
      verdict: 'accurate' | 'inaccurate',
      severity: PredictionReview['actualSeverity'],
      note?: string,
    ) => {
      updateReviewVerdict(reviewId, verdict, severity, note)
      refreshData()
    },
    [refreshData],
  )

  const handleClearAll = useCallback(() => {
    clearAllReviews()
    refreshData()
  }, [refreshData])

  const pendingReviews = reviews.filter((r) => r.verdict === 'pending')
  const reviewedList = reviews.filter((r) => r.verdict !== 'pending')
  const displayReviews = showAll ? reviewedList : reviewedList.slice(-10)

  const getTrustColor = (score: number) => {
    if (score >= 80) return 'text-primary'
    if (score >= 60) return 'text-yellow-400'
    if (score >= 40) return 'text-orange-400'
    return 'text-red-400'
  }

  const getTrendIcon = (trend: AccuracyStats['recentTrend']) => {
    if (trend === 'improving') return { Icon: TrendingUp, color: 'text-primary', label: 'Improving' }
    if (trend === 'declining') return { Icon: TrendingDown, color: 'text-red-400', label: 'Declining' }
    return { Icon: Minus, color: 'text-muted-foreground', label: 'Stable' }
  }

  return (
    <div className="space-y-6 animate-float-up">
      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap">
        <Shield className="h-5 w-5 text-primary" />
        <h2 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
          Prediction Review System
        </h2>
        <span className="text-[9px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-mono">
          ML FEEDBACK LOOP
        </span>
      </div>

      {/* Trust Score Dashboard */}
      {stats && stats.totalReviews > 0 && (
        <div className="glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Gauge className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
              System Trust Score
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {/* Trust Score */}
            <div className="glass rounded-xl p-4 text-center">
              <div className={`text-3xl font-bold tabular-nums ${getTrustColor(stats.trustScore)}`}>
                {stats.trustScore}
              </div>
              <p className="text-[9px] text-muted-foreground font-mono mt-1">TRUST SCORE</p>
              <div className="h-1.5 rounded-full bg-secondary mt-2 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${stats.trustScore}%`,
                    background: stats.trustScore >= 80 ? '#10b981' : stats.trustScore >= 60 ? '#eab308' : '#ef4444',
                  }}
                />
              </div>
            </div>

            {/* Accuracy Rate */}
            <div className="glass rounded-xl p-4 text-center">
              <div className="text-3xl font-bold tabular-nums text-foreground">
                {stats.accuracyRate}<span className="text-xs text-muted-foreground">%</span>
              </div>
              <p className="text-[9px] text-muted-foreground font-mono mt-1">ACCURACY RATE</p>
              <div className="flex items-center justify-center gap-1 mt-2">
                {(() => {
                  const trend = getTrendIcon(stats.recentTrend)
                  return (
                    <>
                      <trend.Icon className={`h-3 w-3 ${trend.color}`} />
                      <span className={`text-[9px] font-mono ${trend.color}`}>{trend.label}</span>
                    </>
                  )
                })()}
              </div>
            </div>

            {/* Total Reviews */}
            <div className="glass rounded-xl p-4 text-center">
              <div className="text-3xl font-bold tabular-nums text-foreground">{stats.totalReviews}</div>
              <p className="text-[9px] text-muted-foreground font-mono mt-1">TOTAL REVIEWS</p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <span className="flex items-center gap-0.5 text-[9px]">
                  <CheckCircle2 className="h-3 w-3 text-primary" />
                  <span className="text-primary tabular-nums">{stats.accurateCount}</span>
                </span>
                <span className="flex items-center gap-0.5 text-[9px]">
                  <XCircle className="h-3 w-3 text-red-400" />
                  <span className="text-red-400 tabular-nums">{stats.inaccurateCount}</span>
                </span>
                <span className="flex items-center gap-0.5 text-[9px]">
                  <HelpCircle className="h-3 w-3 text-muted-foreground" />
                  <span className="text-muted-foreground tabular-nums">{stats.pendingCount}</span>
                </span>
              </div>
            </div>

            {/* Calibration Impact */}
            <div className="glass rounded-xl p-4 text-center">
              <div className="text-3xl font-bold tabular-nums text-foreground">
                {Object.keys(stats.byRiskType).length}
              </div>
              <p className="text-[9px] text-muted-foreground font-mono mt-1">RISK TYPES REVIEWED</p>
              <p className="text-[9px] text-primary font-mono mt-2">CALIBRATION ACTIVE</p>
            </div>
          </div>

          {/* Per-risk accuracy bars */}
          {Object.keys(stats.byRiskType).length > 0 && (
            <div className="space-y-2 mt-4">
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest">
                ACCURACY BY RISK TYPE
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {Object.entries(stats.byRiskType).map(([type, data]) => {
                  const cal = getCalibrationFactor(type)
                  return (
                    <div key={type} className="glass rounded-lg p-2 text-center">
                      <p className="text-[9px] font-mono text-muted-foreground uppercase">{type}</p>
                      <p className="text-sm font-bold tabular-nums text-foreground">{data.rate}%</p>
                      <div className="h-1 rounded-full bg-secondary mt-1 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${data.rate}%`,
                            background: data.rate >= 80 ? '#10b981' : data.rate >= 60 ? '#eab308' : '#ef4444',
                          }}
                        />
                      </div>
                      <p className="text-[8px] font-mono text-muted-foreground mt-1">
                        Cal: {cal.toFixed(2)}x | {data.total} reviews
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Snapshot Button */}
      <div className="glass rounded-2xl p-4 flex items-center gap-4">
        <div className="flex-1">
          <p className="text-sm font-semibold text-foreground">Snapshot Current Predictions</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Save current risk scores to review later. Like "Where is my Train" -- verify if predictions matched reality.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSnapshot}
          disabled={snapshotTaken}
          className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
            snapshotTaken
              ? 'bg-primary/20 text-primary cursor-default'
              : 'bg-primary text-primary-foreground hover:scale-105 active:scale-95'
          }`}
        >
          {snapshotTaken ? 'Saved' : 'Take Snapshot'}
        </button>
      </div>

      {/* Pending Reviews */}
      {pendingReviews.length > 0 && (
        <div className="glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-yellow-400" />
            <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
              Pending Reviews ({pendingReviews.length})
            </h3>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Were these predictions accurate? Your feedback trains the ML calibration model.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {pendingReviews.slice(0, 10).map((review) => {
              const isExpanded = expandedReview === review.id
              return (
                <div key={review.id} className="glass rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-foreground">{review.riskType}</p>
                      <p className="text-[10px] text-muted-foreground font-mono">
                        Predicted: {review.predictedScore}% | {review.confidenceAtPrediction}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-[9px] text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {new Date(review.timestamp).toLocaleDateString()}
                    </div>
                  </div>

                  {/* Quick verdict buttons */}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleVerdict(review.id, 'accurate')}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors text-[11px] font-medium"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      Accurate
                    </button>
                    <button
                      type="button"
                      onClick={() => handleVerdict(review.id, 'inaccurate')}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors text-[11px] font-medium"
                    >
                      <ThumbsDown className="h-3.5 w-3.5" />
                      Inaccurate
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedReview(isExpanded ? null : review.id)}
                      className="px-2 py-2 rounded-lg bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    </button>
                  </div>

                  {/* Detailed feedback (expanded) */}
                  {isExpanded && (
                    <div className="space-y-3 animate-float-up">
                      <p className="text-[10px] font-mono text-muted-foreground tracking-widest">
                        WHAT ACTUALLY HAPPENED?
                      </p>
                      <div className="grid grid-cols-5 gap-1">
                        {SEVERITY_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              handleDetailedVerdict(
                                review.id,
                                opt.value === 'none' ? 'inaccurate' : 'accurate',
                                opt.value as PredictionReview['actualSeverity'],
                              )
                            }
                            className="glass rounded-lg py-2 px-1 text-center hover:border-primary/30 transition-all text-[9px]"
                          >
                            <span className={`block font-medium ${opt.color}`}>{opt.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Reviewed History */}
      {reviewedList.length > 0 && (
        <div className="glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
                Review History ({reviewedList.length})
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {reviewedList.length > 10 && (
                <button
                  type="button"
                  onClick={() => setShowAll(!showAll)}
                  className="text-[10px] text-primary hover:underline font-mono"
                >
                  {showAll ? 'Show Recent' : 'Show All'}
                </button>
              )}
              <button
                type="button"
                onClick={handleClearAll}
                className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-red-400 transition-colors"
              >
                <Trash2 className="h-3 w-3" />
                Clear
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            {displayReviews.reverse().map((review) => (
              <div
                key={review.id}
                className="flex items-center gap-3 glass rounded-lg px-3 py-2 text-[11px]"
              >
                {review.verdict === 'accurate' ? (
                  <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-400 flex-shrink-0" />
                )}
                <span className="font-medium text-foreground w-20">{review.riskType}</span>
                <span className="font-mono tabular-nums text-muted-foreground">{review.predictedScore}%</span>
                {review.actualSeverity && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
                    Actual: {review.actualSeverity}
                  </span>
                )}
                <span className="ml-auto text-[9px] text-muted-foreground font-mono">
                  {new Date(review.timestamp).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {reviews.length === 0 && (
        <div className="glass rounded-2xl p-8 text-center space-y-3">
          <Target className="h-10 w-10 text-muted-foreground/30 mx-auto" />
          <p className="text-sm text-muted-foreground">No predictions reviewed yet</p>
          <p className="text-[11px] text-muted-foreground/70 max-w-sm mx-auto">
            Take a snapshot of current risk predictions, then come back later to report if they were accurate.
            Your feedback builds a calibration model that adjusts future prediction scores -- like how "Where is my Train"
            uses crowd reports to improve arrival estimates.
          </p>
        </div>
      )}

      {/* How it works */}
      <div className="glass rounded-2xl p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
            How ML Calibration Works
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-[11px] text-muted-foreground">
          <div className="glass rounded-lg p-3 text-center space-y-1">
            <p className="text-primary font-bold text-lg">1</p>
            <p className="font-medium text-foreground">Snapshot</p>
            <p>Save current risk predictions as a timestamped record</p>
          </div>
          <div className="glass rounded-lg p-3 text-center space-y-1">
            <p className="text-primary font-bold text-lg">2</p>
            <p className="font-medium text-foreground">Observe</p>
            <p>Wait for the predicted time window and observe what happens</p>
          </div>
          <div className="glass rounded-lg p-3 text-center space-y-1">
            <p className="text-primary font-bold text-lg">3</p>
            <p className="font-medium text-foreground">Review</p>
            <p>Report whether the prediction was accurate or not</p>
          </div>
          <div className="glass rounded-lg p-3 text-center space-y-1">
            <p className="text-primary font-bold text-lg">4</p>
            <p className="font-medium text-foreground">Calibrate</p>
            <p>System computes bias correction factors to improve future scores</p>
          </div>
        </div>
      </div>
    </div>
  )
}
