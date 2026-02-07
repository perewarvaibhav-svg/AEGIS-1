'use client'

import { useEffect, useState } from 'react'
import type { RiskScore } from '@/lib/types'
import { RISK_THRESHOLDS } from '@/lib/types'
import { ChevronDown, ChevronUp, Info } from 'lucide-react'
import { useT } from '@/lib/i18n'

interface RiskTilesProps {
  risks: RiskScore[]
  onSelectRisk?: (risk: RiskScore) => void
  lang?: string
}

export function RiskTiles({ risks, onSelectRisk, lang = 'en' }: RiskTilesProps) {
  const tr = useT(lang)
  const [mounted, setMounted] = useState(false)
  const [animatedScores, setAnimatedScores] = useState<number[]>(risks.map(() => 0))
  const [expandedRisk, setExpandedRisk] = useState<string | null>(null)

  useEffect(() => {
    setMounted(true)
    const duration = 1200
    const steps = 30
    const interval = duration / steps

    let step = 0
    const timer = setInterval(() => {
      step++
      const progress = Math.min(step / steps, 1)
      const eased = 1 - (1 - progress) ** 3
      setAnimatedScores(risks.map((r) => Math.round(r.score * eased)))
      if (step >= steps) clearInterval(timer)
    }, interval)

    return () => clearInterval(timer)
  }, [risks])

  const getSeverityClass = (score: number) => {
    if (score >= RISK_THRESHOLDS.CRITICAL) return 'risk-critical'
    if (score >= RISK_THRESHOLDS.HIGH) return 'risk-high'
    if (score >= RISK_THRESHOLDS.MEDIUM) return 'risk-medium'
    return 'risk-low'
  }

  const getTrendIcon = (trend: number) => {
    if (trend > 5) return { symbol: '\u25B2', color: 'text-red-400', label: 'Rising' }
    if (trend < -5) return { symbol: '\u25BC', color: 'text-emerald-400', label: 'Falling' }
    return { symbol: '\u25CF', color: 'text-muted-foreground', label: 'Stable' }
  }

  // Sort: highest score first
  const sorted = [...risks].sort((a, b) => b.score - a.score)
  const dominantRisk = sorted[0]

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
          Satellite Risk Scan
        </h3>
        {dominantRisk && (
          <span
            className="text-[9px] px-2 py-0.5 rounded-full font-mono font-bold"
            style={{ background: `${dominantRisk.color}20`, color: dominantRisk.color }}
          >
            DOMINANT: {dominantRisk.type.toUpperCase()} {dominantRisk.score}%
          </span>
        )}
      </div>

      <div className="grid grid-cols-5 gap-2 stagger-children">
        {risks.map((risk, idx) => {
          const trend = getTrendIcon(risk.trend)
          const isExpanded = expandedRisk === risk.type
          return (
            <div key={risk.type}>
              <button
                type="button"
                onClick={() => {
                  onSelectRisk?.(risk)
                  setExpandedRisk(isExpanded ? null : risk.type)
                }}
                className={`w-full glass rounded-xl p-3 text-center transition-all duration-300 hover:scale-105 cursor-pointer ${getSeverityClass(risk.score)} ${
                  mounted ? 'opacity-100' : 'opacity-0'
                }`}
                style={{
                  borderColor: `${risk.color}40`,
                  animationDelay: `${idx * 0.05}s`,
                }}
              >
                <div className="text-[10px] tracking-[0.15em] text-muted-foreground uppercase mb-2">
                  {t(risk.type, lang)}
                </div>
                <div className="text-2xl font-bold text-foreground tabular-nums animate-count-up">
                  {animatedScores[idx]}
                  <span className="text-xs text-muted-foreground">%</span>
                </div>
                <div className={`text-[10px] font-mono mt-1 ${trend.color}`}>
                  {trend.symbol} {Math.abs(risk.trend)}%
                </div>
                <div className={`text-[8px] font-mono mt-0.5 ${
                  risk.confidence === 'HIGH' ? 'text-primary' :
                  risk.confidence === 'MEDIUM' ? 'text-yellow-400' : 'text-muted-foreground'
                }`}>
                  {risk.confidence}
                </div>
              </button>

              {/* Expanded explanation */}
              {isExpanded && risk.explanation && (
                <div className="mt-1 glass rounded-lg p-2 animate-float-up">
                  <div className="flex items-start gap-1.5">
                    <Info className="h-3 w-3 text-primary flex-shrink-0 mt-0.5" />
                    <p className="text-[10px] text-muted-foreground leading-relaxed">
                      {risk.explanation}
                    </p>
                  </div>
                  {/* Feature contribution bars */}
                  {risk.contributions && (
                    <div className="mt-2 space-y-1">
                      {Object.entries(risk.contributions).slice(0, 3).map(([key, val]) => (
                        <div key={key} className="flex items-center gap-2">
                          <span className="text-[8px] text-muted-foreground w-16 truncate capitalize">{key.replace('_', ' ')}</span>
                          <div className="flex-1 h-1 rounded-full bg-secondary overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{ width: `${Math.min(val, 100)}%`, background: risk.color }}
                            />
                          </div>
                          <span className="text-[8px] text-muted-foreground w-8 text-right">{Math.round(val)}%</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
