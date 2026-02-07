'use client'

import { useEffect, useState } from 'react'
import type { WeatherData } from '@/lib/types'
import { useT } from '@/lib/i18n'
import {
  Thermometer,
  Gauge,
  Droplets,
  Wind,
  Eye,
  Cloud,
  Sun,
  Sunset,
  Clock,
  CloudRain,
} from 'lucide-react'

interface WeatherGridProps {
  weather: WeatherData
  city: string
  lang?: string
}

const weatherItems = [
  { key: 'temp', label: 'Temperature', unit: '\u00B0C', icon: Thermometer, color: '#f97316' },
  { key: 'feelsLike', label: 'Feels Like', unit: '\u00B0C', icon: Thermometer, color: '#fb923c' },
  { key: 'pressure', label: 'Pressure', unit: 'hPa', icon: Gauge, color: '#a855f7' },
  { key: 'humidity', label: 'Humidity', unit: '%', icon: Droplets, color: '#3b82f6' },
  { key: 'windSpeed', label: 'Wind Speed', unit: 'm/s', icon: Wind, color: '#38bdf8' },
  { key: 'visibility', label: 'Visibility', unit: 'km', icon: Eye, color: '#6ee7b7' },
  { key: 'clouds', label: 'Clouds', unit: '%', icon: Cloud, color: '#94a3b8' },
  { key: 'aqi', label: 'Air Quality', unit: '', icon: CloudRain, color: '#94a3b8' },
  { key: 'uv', label: 'UV Index', unit: '', icon: Sun, color: '#fbbf24' },
  { key: 'sunrise', label: 'Sunrise', unit: '', icon: Sun, color: '#fb923c' },
  { key: 'sunset', label: 'Sunset', unit: '', icon: Sunset, color: '#c084fc' },
  { key: 'localTime', label: 'Local Time', unit: '', icon: Clock, color: '#10b981' },
] as const

export function WeatherGrid({ weather, city, lang = 'en' }: WeatherGridProps) {
  const [mounted, setMounted] = useState(false)
  const tr = useT(lang)
  useEffect(() => setMounted(true), [])

  const getValue = (key: string) => {
    const val = weather[key as keyof WeatherData]
    if (key === 'visibility' && typeof val === 'number') return (val / 1000).toFixed(1)
    if (key === 'feelsLike' && val === undefined) return weather.temp
    if (key === 'clouds' && val === undefined) return '--'
    if (typeof val === 'number') return Math.round(val * 10) / 10
    return val ?? '--'
  }

  const getConditionBadge = () => {
    const temp = weather.temp
    if (temp > 40) return { label: 'EXTREME HEAT', color: 'bg-red-500/20 text-red-400' }
    if (temp > 35) return { label: 'HOT', color: 'bg-orange-500/20 text-orange-400' }
    if (temp < 0) return { label: 'FREEZING', color: 'bg-blue-500/20 text-blue-400' }
    if (temp < 10) return { label: 'COLD', color: 'bg-cyan-500/20 text-cyan-400' }
    if (weather.humidity > 85) return { label: 'HIGH MOISTURE', color: 'bg-blue-500/20 text-blue-400' }
    if (weather.windSpeed > 15) return { label: 'HIGH WIND', color: 'bg-sky-500/20 text-sky-400' }
    return { label: weather.description?.toUpperCase() || 'NORMAL', color: 'bg-primary/10 text-primary' }
  }

  const condition = getConditionBadge()

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
          {tr('Weather Telemetry')}
        </h3>
        <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-mono">
          {weather.status}
        </span>
        <span className="text-xs text-muted-foreground">{city}</span>
        <span className={`text-[9px] px-2 py-0.5 rounded-full font-mono font-bold ${condition.color}`}>
          {condition.label}
        </span>
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-2 stagger-children">
        {weatherItems.map((item) => {
          const Icon = item.icon
          const val = getValue(item.key)
          return (
            <div
              key={item.key}
              className={`glass rounded-xl p-3 text-center transition-all duration-300 hover:scale-105 hover:border-primary/30 ${
                mounted ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <Icon className="mx-auto mb-2 h-4 w-4" style={{ color: item.color }} />
              <div className="text-lg font-bold text-foreground tabular-nums">
                {val}
                {item.unit && <span className="text-[9px] text-muted-foreground ml-0.5">{item.unit}</span>}
              </div>
              <div className="text-[9px] tracking-[0.1em] text-muted-foreground uppercase mt-1">
                {tr(item.label)}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
