'use client'

import { useEffect, useState, useCallback } from 'react'
import { StatusPulse } from './status-pulse'
import {
  Shield,
  MapPin,
  Clock,
  Hash,
  RotateCcw,
  Settings,
  Copy,
  CheckCheck,
  Moon,
  Sun,
  Languages,
  FileText,
} from 'lucide-react'
import type { MissionState } from '@/lib/mission-store'

interface HeaderProps {
  city: string
  lat: number
  lon: number
  role: string
  emergencyId: string
  locked: boolean
  onReset: () => void
  theme?: 'dark' | 'light'
  onToggleTheme?: () => void
  onGenerateReport?: () => void
  language?: string
  onLanguageChange?: () => void
}

export function Header({
  city, lat, lon, role, emergencyId, locked, onReset,
  theme = 'dark', onToggleTheme, onGenerateReport, language = 'en', onLanguageChange,
}: HeaderProps) {
  const [time, setTime] = useState('')
  const [uptime, setUptime] = useState(0)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const update = () => {
      setTime(new Date().toLocaleTimeString('en-US', { hour12: false }))
      setUptime((prev) => prev + 1)
    }
    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [])

  const formatUptime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const handleCopyId = useCallback(async () => {
    if (!emergencyId) return
    try {
      await navigator.clipboard.writeText(emergencyId)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }, [emergencyId])

  return (
    <header className="glass sticky top-0 z-50 border-b border-border/30">
      <div className="flex items-center gap-4 px-4 py-2.5">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary/15 flex items-center justify-center animate-pulse-glow">
            <Shield className="h-4 w-4 text-primary" />
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase">Aegis Sentinel</p>
            <p className="text-[9px] text-muted-foreground font-mono tracking-wider">
              DISASTER MISSION CONTROL v4.0
            </p>
          </div>
        </div>

        <div className="h-6 w-px bg-border/30 hidden sm:block" />

        {/* Status */}
        <div className="hidden sm:flex items-center gap-1.5">
          <StatusPulse status={locked ? 'online' : 'offline'} />
          <span className="text-[10px] font-mono text-muted-foreground">
            {locked ? 'MISSION ACTIVE' : 'STANDBY'}
          </span>
        </div>

        {/* Location */}
        {locked && (
          <div className="flex items-center gap-4 text-[10px] font-mono text-muted-foreground animate-slide-in-left">
            <div className="flex items-center gap-1">
              <MapPin className="h-3 w-3 text-primary" />
              <span className="text-foreground font-medium truncate max-w-[120px]">{city}</span>
            </div>
            <span className="hidden lg:inline">{lat.toFixed(4)}, {lon.toFixed(4)}</span>
            <div className="hidden lg:flex items-center gap-1">
              <Settings className="h-3 w-3" />
              <span>{role}</span>
            </div>
          </div>
        )}

        {/* Right side */}
        <div className="ml-auto flex items-center gap-3 text-[10px] font-mono">
          {/* Emergency ID with copy */}
          {locked && emergencyId && (
            <button
              type="button"
              onClick={handleCopyId}
              className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
              title="Copy Emergency ID"
            >
              <Hash className="h-3 w-3" />
              <span className="text-primary">{emergencyId}</span>
              {copied ? <CheckCheck className="h-3 w-3 text-primary" /> : <Copy className="h-3 w-3" />}
            </button>
          )}

          {/* Language indicator */}
          {locked && onLanguageChange && (
            <button
              type="button"
              onClick={onLanguageChange}
              className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
              title="Change Language"
            >
              <Languages className="h-3 w-3" />
              <span className="uppercase">{language}</span>
            </button>
          )}

          {/* Theme toggle */}
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
              title={theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
            >
              {theme === 'dark' ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
            </button>
          )}

          {/* Generate report */}
          {locked && onGenerateReport && (
            <button
              type="button"
              onClick={onGenerateReport}
              className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
              title="Generate SITREP"
            >
              <FileText className="h-3 w-3" />
              <span className="hidden sm:inline">REPORT</span>
            </button>
          )}

          <div className="flex items-center gap-1 text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span className="tabular-nums">{time}</span>
          </div>
          {locked && (
            <span className="text-muted-foreground/60 hidden sm:inline">UP {formatUptime(uptime)}</span>
          )}
          {locked && (
            <button
              type="button"
              onClick={onReset}
              className="flex items-center gap-1 text-muted-foreground hover:text-red-400 transition-colors"
              title="Reset Mission"
            >
              <RotateCcw className="h-3 w-3" />
              <span className="hidden sm:inline">RESET</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
