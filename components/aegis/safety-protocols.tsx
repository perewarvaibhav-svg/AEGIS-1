'use client'

import { useState } from 'react'
import { Shield, CheckCircle2, AlertTriangle, Backpack, Building2, Radio, Route, HeartHandshake } from 'lucide-react'
import type { RiskScore } from '@/lib/types'
import { SURVIVAL_KIT_ITEMS, INFRASTRUCTURE_TYPES } from '@/lib/types'
import { getPrecautions } from '@/lib/risk-engine'
import { generateSMSPacket, type MissionState } from '@/lib/mission-store'

interface SafetyProtocolsProps {
  mission: MissionState
}

export function SafetyProtocols({ mission }: SafetyProtocolsProps) {
  const [activeSection, setActiveSection] = useState<'protocols' | 'kit' | 'emergency' | 'sos' | 'community'>('protocols')
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set())
  const [sosActivated, setSosActivated] = useState(false)
  const [sosCopied, setSosCopied] = useState(false)

  const precautions = mission.risks.length > 0 ? getPrecautions(mission.role, mission.risks) : []
  const topRisk = [...(mission.risks || [])].sort((a, b) => b.score - a.score)[0]
  const kitItems = topRisk ? (SURVIVAL_KIT_ITEMS[topRisk.type === 'Seismic' ? 'Earthquake' : topRisk.type] || SURVIVAL_KIT_ITEMS.Flood) : SURVIVAL_KIT_ITEMS.Flood
  const baseKit = [
    '3-day potable water supply (9L per person)',
    'Tactical first aid kit with trauma supplies',
    'LED flashlight with extra batteries',
    'High-capacity power bank (20000mAh+)',
    'Emergency Mylar blankets',
    'Non-perishable food (72h supply)',
    'Multi-tool / knife',
    'N95 dust masks (pack of 10)',
    'Waterproof document bag',
    'Emergency cash and coins',
  ]
  const fullKit = [...baseKit, ...kitItems]

  const toggleCheck = (item: string) => {
    setCheckedItems(prev => {
      const next = new Set(prev)
      if (next.has(item)) next.delete(item)
      else next.add(item)
      return next
    })
  }

  const emergencyResources = [
    { type: 'HOSPITAL', name: 'General Medical Center', dist: '2.4 km', status: 'OPERATIONAL', color: '#ef4444', icon: Building2 },
    { type: 'FIRE STATION', name: 'Central Fire Station', dist: '3.1 km', status: 'ON-CALL', color: '#f97316', icon: Building2 },
    { type: 'SHELTER', name: 'Community Relief Hall', dist: '1.8 km', status: 'OPEN', color: '#3b82f6', icon: Building2 },
    { type: 'RESCUE HQ', name: 'District Emergency HQ', dist: '4.2 km', status: 'ACTIVE', color: '#10b981', icon: Shield },
    { type: 'MOBILE CLINIC', name: 'Tactical Medical Unit', dist: '0.5 km', status: 'DEPLOYED', color: '#a855f7', icon: HeartHandshake },
  ]

  const sosMessage = `SOS EMERGENCY - AEGIS SENTINEL
ID: ${mission.emergencyId}
Location: ${mission.city}
Coordinates: ${mission.lat.toFixed(6)}, ${mission.lon.toFixed(6)}
Time: ${new Date().toISOString()}
Active Threats: ${mission.risks.filter(r => r.score > 40).sort((a,b) => b.score - a.score).slice(0, 3).map(r => `${r.type} (${r.score}%)`).join(', ') || 'None above threshold'}
Weather: ${mission.weather?.temp ?? 'N/A'}C, Wind: ${mission.weather?.windSpeed ?? 'N/A'}m/s
Seismic: ${mission.seismic?.count ?? 0} events, Max Mag: ${mission.seismic?.maxMag ?? 0}
Role: ${mission.role}
---
This is an automated emergency beacon from Aegis Sentinel.`

  const handleCopySOS = async () => {
    try {
      await navigator.clipboard.writeText(sosMessage)
      setSosCopied(true)
      setTimeout(() => setSosCopied(false), 2000)
    } catch { /* fallback */ }
  }

  const smsPacket = generateSMSPacket(mission)

  const sections = [
    { id: 'protocols' as const, label: 'Safety Protocols', icon: Shield },
    { id: 'kit' as const, label: 'Survival Kit', icon: Backpack },
    { id: 'emergency' as const, label: 'Emergency Locator', icon: Building2 },
    { id: 'sos' as const, label: 'SOS Beacon', icon: Radio },
    { id: 'community' as const, label: 'Offline Bridge', icon: Route },
  ]

  return (
    <div className="space-y-4 animate-float-up">
      {/* Section selector */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {sections.map(sec => {
          const Icon = sec.icon
          const isActive = activeSection === sec.id
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveSection(sec.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all flex-shrink-0 ${
                isActive ? 'bg-primary/15 text-primary border border-primary/30' : 'glass text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {sec.label}
            </button>
          )
        })}
      </div>

      {/* Safety Protocols */}
      {activeSection === 'protocols' && (
        <div className="glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
              Tactical Action Briefing
            </h3>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-mono">
              {mission.role}
            </span>
          </div>
          <div className="space-y-2 stagger-children">
            {precautions.length > 0 ? precautions.map((p, idx) => (
              <div key={`p-${idx}`} className="glass rounded-xl p-3 flex items-start gap-3 transition-all hover:translate-x-1">
                <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-xs text-foreground/80 leading-relaxed">{p}</p>
              </div>
            )) : (
              <p className="text-xs text-muted-foreground">Waiting for risk data to generate role-specific protocols...</p>
            )}
          </div>
        </div>
      )}

      {/* Survival Kit */}
      {activeSection === 'kit' && (
        <div className="glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Backpack className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
              Smart Survival Kit
            </h3>
            {topRisk && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full font-mono" style={{ background: `${topRisk.color}20`, color: topRisk.color }}>
                {topRisk.type}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Checklist adapted to <span className="text-primary font-medium">{topRisk?.type || 'general'}</span> threat profile at <span className="text-foreground">{mission.city}</span>.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {fullKit.map((item, idx) => (
              <label key={`kit-${idx}`} className="flex items-center gap-3 glass rounded-xl p-3 cursor-pointer hover:border-primary/30 transition-all">
                <input
                  type="checkbox"
                  checked={checkedItems.has(item)}
                  onChange={() => toggleCheck(item)}
                  className="h-4 w-4 rounded border-border accent-primary flex-shrink-0"
                />
                <span className={`text-xs ${checkedItems.has(item) ? 'line-through text-muted-foreground' : 'text-foreground/80'}`}>
                  {item}
                </span>
              </label>
            ))}
          </div>
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <span>{checkedItems.size}/{fullKit.length} items verified</span>
            <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${(checkedItems.size / fullKit.length) * 100}%` }} />
            </div>
          </div>
        </div>
      )}

      {/* Emergency Locator */}
      {activeSection === 'emergency' && (
        <div className="glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
              Critical Infrastructure Locator
            </h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Emergency assets within 10km radius of <span className="text-foreground font-medium">{mission.city}</span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {emergencyResources.map((res, idx) => {
              const Icon = res.icon
              return (
                <div key={`er-${idx}`} className="glass rounded-xl p-4 space-y-2" style={{ borderTop: `3px solid ${res.color}` }}>
                  <div className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5" style={{ color: res.color }} />
                    <span className="text-[10px] font-mono uppercase" style={{ color: res.color }}>{res.type}</span>
                  </div>
                  <p className="text-sm font-semibold text-foreground">{res.name}</p>
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                    <span>{res.dist}</span>
                    <span style={{ color: res.color }}>{res.status}</span>
                  </div>
                </div>
              )
            })}
          </div>
          <p className="text-[10px] text-muted-foreground italic">
            Distances are approximate. Verify accessibility before traveling. Avoid compromised routes.
          </p>
        </div>
      )}

      {/* SOS Beacon */}
      {activeSection === 'sos' && (
        <div className="glass rounded-2xl p-6 space-y-4 border border-destructive/20">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-destructive" />
            <h3 className="text-sm font-semibold tracking-widest uppercase text-destructive">
              {sosActivated ? 'BEACON ACTIVE' : 'Emergency SOS Terminal'}
            </h3>
          </div>

          {!sosActivated ? (
            <div className="text-center space-y-4">
              <div className="mx-auto h-16 w-16 rounded-full bg-destructive/20 flex items-center justify-center relative">
                <AlertTriangle className="h-8 w-8 text-destructive" />
                <span className="absolute inset-0 rounded-full border-2 border-destructive/40 animate-pulse-ring" />
              </div>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Activating this beacon generates an emergency message with your mission data. Copy and share with local authorities or emergency services.
              </p>
              <button
                type="button"
                onClick={() => setSosActivated(true)}
                className="w-full py-3 rounded-xl bg-destructive text-destructive-foreground font-semibold text-sm tracking-wider hover:bg-destructive/90 transition-colors"
              >
                ACTIVATE SOS BEACON
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <pre className="text-[11px] font-mono text-foreground/80 whitespace-pre-wrap bg-secondary/30 rounded-xl p-4 max-h-64 overflow-y-auto leading-relaxed">
                {sosMessage}
              </pre>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopySOS}
                  className="flex-1 py-2.5 rounded-xl glass text-xs font-semibold hover:border-primary/30 transition-all"
                >
                  {sosCopied ? 'COPIED' : 'COPY MESSAGE'}
                </button>
                <button
                  type="button"
                  onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(sosMessage)}`, '_blank')}
                  className="flex-1 py-2.5 rounded-xl glass text-xs font-semibold hover:border-primary/30 transition-all"
                >
                  SHARE VIA WHATSAPP
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Offline Bridge / Community */}
      {activeSection === 'community' && (
        <div className="glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Route className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
              Digital Lifeline (Offline Bridge)
            </h3>
          </div>
          <p className="text-xs text-muted-foreground">
            No internet? Generate an SMS packet with your emergency data to send via text message.
          </p>

          <div className="space-y-3">
            <div className="glass-emerald rounded-xl p-4 space-y-2">
              <p className="text-[10px] font-mono text-primary uppercase tracking-wider">SMS Emergency Packet</p>
              <code className="block text-[11px] font-mono text-foreground/80 break-all bg-secondary/30 rounded-lg p-3">
                {smsPacket}
              </code>
            </div>

            <a
              href={`sms:?body=${encodeURIComponent(smsPacket)}`}
              className="block w-full py-3 rounded-xl bg-destructive text-destructive-foreground text-center text-sm font-semibold tracking-wider hover:bg-destructive/90 transition-colors"
            >
              Open SMS App with Emergency Data
            </a>

            <div className="glass rounded-xl p-4 space-y-2">
              <p className="text-xs font-semibold text-foreground">Emergency Numbers</p>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="flex justify-between"><span className="text-muted-foreground">India (NDMA)</span><span className="text-primary font-mono">1078</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Police</span><span className="text-primary font-mono">100</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Fire</span><span className="text-primary font-mono">101</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Ambulance</span><span className="text-primary font-mono">102/108</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">International</span><span className="text-primary font-mono">112</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">USA/Canada</span><span className="text-primary font-mono">911</span></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
