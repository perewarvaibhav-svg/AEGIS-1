'use client'

import type { RiskScore, StrategicForecast, TacticalTimelinePoint, ForecastPoint } from '@/lib/types'
import { RISK_THRESHOLDS } from '@/lib/types'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  BarChart, Bar, Cell,
} from 'recharts'
import { TrendingUp, Activity, Target, Brain, Clock, BarChart3 } from 'lucide-react'

interface RiskAnalyticsProps {
  risks: RiskScore[]
  forecast: ForecastPoint[]
  strategicForecast: StrategicForecast[]
  tacticalTimeline: TacticalTimelinePoint[]
}

export function RiskAnalytics({ risks, forecast, strategicForecast, tacticalTimeline }: RiskAnalyticsProps) {
  const radarData = risks.map((r) => ({
    subject: r.type,
    value: r.score,
    fullMark: 100,
  }))

  // Risk benchmark (compare current vs baseline of 30)
  const benchmarkData = risks.map((r) => ({
    name: r.type.slice(0, 4),
    current: r.score,
    baseline: 30,
    color: r.color,
  }))

  // Feature contributions for XAI (top risk)
  const topRisk = [...risks].sort((a, b) => b.score - a.score)[0]
  const xaiData = topRisk?.contributions
    ? Object.entries(topRisk.contributions).map(([key, val]) => ({
        feature: key.replace('_', ' '),
        contribution: Math.round(val),
        fill: topRisk.color,
      }))
    : []

  // 72-hour risk pulse (stacked area for all 10 risks)
  const riskPulseData = Array.from({ length: 24 }, (_, i) => {
    const point: Record<string, number | string> = {
      time: `${(i * 3).toString().padStart(2, '0')}h`,
    }
    risks.forEach((r) => {
      const drift = Math.sin(i / 4 + risks.indexOf(r)) * 8 + (Math.random() - 0.5) * 5
      point[r.type] = Math.max(1, Math.min(98, Math.round(r.score + drift)))
    })
    return point
  })

  const severityColor = (level: string) => {
    if (level === 'critical') return '#ef4444'
    if (level === 'high') return '#f97316'
    if (level === 'medium') return '#eab308'
    return '#10b981'
  }

  return (
    <div className="space-y-6 animate-float-up">
      {/* Tactical Risk Radar */}
      <div className="glass rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
            Tactical Risk Radar
          </h3>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
              <PolarGrid stroke="hsl(0 0% 15%)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#888', fontSize: 10 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#666', fontSize: 9 }} />
              <Radar
                name="Risk Level"
                dataKey="value"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.2}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 72-Hour Risk Pulse - Stacked Area */}
      <div className="glass rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
            72-Hour Risk Pulse
          </h3>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={riskPulseData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 15%)" />
              <XAxis dataKey="time" tick={{ fill: '#666', fontSize: 9 }} interval={3} />
              <YAxis tick={{ fill: '#666', fontSize: 9 }} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(0 0% 6%)',
                  border: '1px solid hsl(0 0% 15%)',
                  borderRadius: '12px',
                  fontSize: 10,
                  color: '#e5e5e5',
                }}
              />
              {risks.slice(0, 5).map((r) => (
                <Area
                  key={r.type}
                  type="monotone"
                  dataKey={r.type}
                  stroke={r.color}
                  fill={r.color}
                  fillOpacity={0.05}
                  strokeWidth={1.5}
                  dot={false}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap gap-2">
          {risks.slice(0, 5).map((r) => (
            <span key={r.type} className="flex items-center gap-1 text-[9px] font-mono">
              <span className="h-2 w-2 rounded-full" style={{ background: r.color }} />
              {r.type}
            </span>
          ))}
        </div>
      </div>

      {/* Risk Benchmark */}
      <div className="glass rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
            Risk Benchmark vs Baseline
          </h3>
        </div>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={benchmarkData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 15%)" />
              <XAxis dataKey="name" tick={{ fill: '#666', fontSize: 9 }} />
              <YAxis tick={{ fill: '#666', fontSize: 9 }} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(0 0% 6%)',
                  border: '1px solid hsl(0 0% 15%)',
                  borderRadius: '12px',
                  fontSize: 10,
                  color: '#e5e5e5',
                }}
              />
              <Bar dataKey="current" name="Current" radius={[4, 4, 0, 0]}>
                {benchmarkData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.7} />
                ))}
              </Bar>
              <Bar dataKey="baseline" name="Baseline" fill="#444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Feature Contribution Analysis (XAI) */}
      {xaiData.length > 0 && (
        <div className="glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
              Feature Contribution Analysis (XAI)
            </h3>
            <span className="text-[9px] px-2 py-0.5 rounded-full font-mono" style={{ background: `${topRisk.color}20`, color: topRisk.color }}>
              {topRisk.type}
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground">
            What factors are driving the {topRisk.type} risk score of {topRisk.score}%?
          </p>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={xaiData} layout="vertical" margin={{ top: 0, right: 20, left: 60, bottom: 0 }}>
                <XAxis type="number" domain={[0, 100]} tick={{ fill: '#666', fontSize: 9 }} />
                <YAxis type="category" dataKey="feature" tick={{ fill: '#888', fontSize: 10 }} width={55} />
                <Bar dataKey="contribution" radius={[0, 4, 4, 0]}>
                  {xaiData.map((entry, index) => (
                    <Cell key={`xai-${index}`} fill={entry.fill} fillOpacity={0.6} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Tactical Timeline */}
      {tacticalTimeline.length > 0 && (
        <div className="glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
              Tactical Timeline
            </h3>
          </div>
          <div className="flex gap-3">
            {tacticalTimeline.map((point) => (
              <div key={point.label} className="flex-1 glass rounded-xl p-3 text-center space-y-2">
                <p className="text-xs font-mono text-muted-foreground">{point.label}</p>
                <div
                  className="h-2 w-full rounded-full"
                  style={{ background: severityColor(point.severity) }}
                />
                <p className="text-[9px] font-mono uppercase" style={{ color: severityColor(point.severity) }}>
                  {point.severity}
                </p>
                <p className="text-[8px] text-muted-foreground">
                  Top: {Object.entries(point.risks).sort(([,a],[,b]) => b - a)[0]?.[0]}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7-Day Strategic Forecast Table */}
      {strategicForecast.length > 0 && (
        <div className="glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
              7-Day Strategic Prediction
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px]">
              <thead>
                <tr className="text-muted-foreground border-b border-border/30">
                  <th className="text-left py-2 px-2 font-mono">Day</th>
                  <th className="text-left py-2 px-2 font-mono">High Risk Agent</th>
                  <th className="text-right py-2 px-2 font-mono">Avg Temp</th>
                  <th className="text-right py-2 px-2 font-mono">Risk Level</th>
                  <th className="text-right py-2 px-2 font-mono">Confidence</th>
                </tr>
              </thead>
              <tbody>
                {strategicForecast.map((day) => (
                  <tr key={day.day} className="border-b border-border/10 hover:bg-secondary/30 transition-colors">
                    <td className="py-2 px-2 font-mono text-foreground">{day.day}</td>
                    <td className="py-2 px-2 text-primary font-semibold">{day.highRiskAgent}</td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums text-foreground">{day.avgTemp}&deg;C</td>
                    <td className="py-2 px-2 text-right">
                      <span className={`font-mono font-bold tabular-nums ${
                        day.riskLevel >= 75 ? 'text-red-400' :
                        day.riskLevel >= 65 ? 'text-orange-400' :
                        day.riskLevel >= 40 ? 'text-yellow-400' : 'text-primary'
                      }`}>
                        {day.riskLevel}%
                      </span>
                    </td>
                    <td className="py-2 px-2 text-right font-mono text-muted-foreground tabular-nums">{day.confidence}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 72h Thermal & Wind Forecast */}
      <div className="glass rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
          72-Hour Tactical Forecast - Thermal & Kinetic
        </h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={forecast} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="windGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 15%)" />
              <XAxis dataKey="time" tick={{ fill: '#666', fontSize: 10 }} interval={3} />
              <YAxis tick={{ fill: '#666', fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(0 0% 6%)',
                  border: '1px solid hsl(0 0% 15%)',
                  borderRadius: '12px',
                  fontSize: 12,
                  color: '#e5e5e5',
                }}
              />
              <Area type="monotone" dataKey="temp" stroke="#f97316" fill="url(#tempGrad)" strokeWidth={2} name="Temperature" dot={false} activeDot={{ r: 4 }} />
              <Area type="monotone" dataKey="windSpeed" stroke="#38bdf8" fill="url(#windGrad)" strokeWidth={2} name="Wind (m/s)" dot={false} activeDot={{ r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Humidity & Pressure */}
      <div className="glass rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
          Atmospheric Pressure & Humidity
        </h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={forecast} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="humGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4ade80" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4ade80" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 15%)" />
              <XAxis dataKey="time" tick={{ fill: '#666', fontSize: 10 }} interval={3} />
              <YAxis tick={{ fill: '#666', fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(0 0% 6%)',
                  border: '1px solid hsl(0 0% 15%)',
                  borderRadius: '12px',
                  fontSize: 12,
                  color: '#e5e5e5',
                }}
              />
              <Area type="monotone" dataKey="humidity" stroke="#4ade80" fill="url(#humGrad)" strokeWidth={2} name="Humidity (%)" dot={false} activeDot={{ r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
