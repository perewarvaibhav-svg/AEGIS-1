'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ROLE_OPTIONS, COUNTRY_CODES, INDIAN_LANGUAGES, GLOBAL_LANGUAGES } from '@/lib/types'
import { getAllSessions, type MissionState } from '@/lib/mission-store'
import { MapPin, Shield, Navigation, Lock, ChevronDown, Phone, KeyRound, History, Trash2, Globe } from 'lucide-react'

interface OnboardingProps {
  onLock: (data: {
    city: string; lat: number; lon: number; role: string;
    linkedDevice?: { phone: string; countryCode: string; linked: boolean };
    language?: string; languageRegion?: 'india' | 'global';
  }) => void
}

export function Onboarding({ onLock }: OnboardingProps) {
  const [city, setCity] = useState('')
  const [lat, setLat] = useState('')
  const [lon, setLon] = useState('')
  const [role, setRole] = useState('General User')
  const [privacyAccepted, setPrivacyAccepted] = useState(false)
  const [gpsLoading, setGpsLoading] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const [step, setStep] = useState<'privacy' | 'location'>('privacy')
  // Device linking
  const [showDeviceLink, setShowDeviceLink] = useState(false)
  const [phoneNumber, setPhoneNumber] = useState('')
  const [countryCode, setCountryCode] = useState('India')
  // Session revival
  const [showRevive, setShowRevive] = useState(false)
  const [reviveId, setReviveId] = useState('')
  // Language
  const [langRegion, setLangRegion] = useState<'india' | 'global'>('india')
  const [language, setLanguage] = useState('English')

  const sessions = typeof window !== 'undefined' ? getAllSessions() : []
  const langDict = langRegion === 'india' ? INDIAN_LANGUAGES : GLOBAL_LANGUAGES
  const selectedLangCode = langDict[language] || 'en'

  const handleGPS = () => {
    if (!navigator.geolocation) {
      setErrors(['Geolocation is not supported by this browser.'])
      return
    }
    setGpsLoading(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const newLat = +pos.coords.latitude.toFixed(6)
        const newLon = +pos.coords.longitude.toFixed(6)
        setLat(String(newLat))
        setLon(String(newLon))
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${newLat}&lon=${newLon}`
          )
          if (res.ok) {
            const data = await res.json()
            const name =
              data.address?.city || data.address?.town || data.address?.village || data.address?.county || ''
            const state = data.address?.state || data.address?.country || ''
            setCity(name ? `${name}, ${state}` : `Location ${newLat}, ${newLon}`)
          }
        } catch {
          setCity(`Location ${newLat}, ${newLon}`)
        }
        setGpsLoading(false)
      },
      () => {
        setErrors(['GPS access denied. Please enter coordinates manually.'])
        setGpsLoading(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const handleSubmit = () => {
    const newErrors: string[] = []
    if (!city.trim()) newErrors.push('City name is required')
    const parsedLat = Number.parseFloat(lat)
    const parsedLon = Number.parseFloat(lon)
    if (Number.isNaN(parsedLat) || Math.abs(parsedLat) > 90) newErrors.push('Valid latitude required (-90 to 90)')
    if (Number.isNaN(parsedLon) || Math.abs(parsedLon) > 180) newErrors.push('Valid longitude required (-180 to 180)')
    if (parsedLat === 0 && parsedLon === 0) newErrors.push('Please provide valid coordinates')

    if (newErrors.length > 0) {
      setErrors(newErrors)
      return
    }

    const linkedDevice = phoneNumber.trim()
      ? { phone: phoneNumber.trim(), countryCode: COUNTRY_CODES[countryCode] || '+91', linked: true }
      : undefined

    onLock({
      city: city.trim(),
      lat: parsedLat,
      lon: parsedLon,
      role,
      linkedDevice,
      language: selectedLangCode,
      languageRegion: langRegion,
    })
  }

  const handleReviveSession = () => {
    const session = sessions.find((s) => s.emergencyId === reviveId.trim().toUpperCase())
    if (session) {
      setCity(session.city)
      setLat(String(session.lat))
      setLon(String(session.lon))
      setRole(session.role)
      setShowRevive(false)
      setErrors([])
    } else {
      setErrors(['No session found with that Emergency ID.'])
    }
  }

  if (step === 'privacy') {
    return (
      <div className="animate-float-up max-w-2xl mx-auto">
        <div className="glass rounded-2xl p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Data Privacy Protocol</h2>
              <p className="text-xs text-muted-foreground">Aegis Sentinel requires your consent</p>
            </div>
          </div>

          <div className="glass-emerald rounded-xl p-5 space-y-3 text-sm text-foreground/80">
            <p className="font-semibold text-foreground">Data Collection & Usage</p>
            <ul className="space-y-2 list-disc list-inside text-muted-foreground">
              <li><strong className="text-foreground">Location Coordinates</strong>: Processed client-side for satellite sync. Not stored on servers.</li>
              <li><strong className="text-foreground">Authority Profile</strong>: Used to tailor tactical advice to your role.</li>
              <li><strong className="text-foreground">Mission Logs</strong>: Stored in your browser session only.</li>
              <li><strong className="text-foreground">Device Linking</strong>: Phone number stored locally only for SMS SOS.</li>
            </ul>
            <p className="font-semibold text-foreground pt-2">Security Assurances</p>
            <ul className="space-y-1 list-disc list-inside text-muted-foreground">
              <li>No data is stored on external cloud servers</li>
              <li>No persistent tracking outside active sessions</li>
              <li>Full data purge capability at any time</li>
              <li>Translation processing via encrypted channels</li>
            </ul>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={privacyAccepted}
              onChange={(e) => setPrivacyAccepted(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-primary"
            />
            <span className="text-sm text-muted-foreground">
              I accept the tactical data processing protocols
            </span>
          </label>

          <Button
            onClick={() => setStep('location')}
            disabled={!privacyAccepted}
            className="w-full h-12 text-sm font-semibold tracking-wide"
          >
            ACCEPT & INITIALIZE
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="animate-float-up max-w-2xl mx-auto">
      <div className="glass rounded-2xl p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
            <MapPin className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">Telemetry Calibration</h2>
            <p className="text-xs text-muted-foreground">Define your location to enable satellite intelligence</p>
          </div>
        </div>

        {/* GPS Sync */}
        <button
          type="button"
          onClick={handleGPS}
          disabled={gpsLoading}
          className="w-full glass-emerald rounded-xl p-4 flex items-center gap-4 transition-all hover:border-primary/40 cursor-pointer disabled:opacity-50"
        >
          <Navigation className={`h-5 w-5 text-primary ${gpsLoading ? 'animate-spin' : ''}`} />
          <div className="text-left flex-1">
            <p className="text-sm font-medium text-foreground">
              {gpsLoading ? 'Acquiring GPS Signal...' : 'Use GPS for Device Location'}
            </p>
            <p className="text-xs text-muted-foreground">Automatic coordinate detection with reverse geocoding</p>
          </div>
        </button>

        {/* Manual inputs */}
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 space-y-2">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">City Name</Label>
            <Input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Enter your city name"
              className="bg-secondary/50 border-border/50 h-11"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Latitude</Label>
            <Input
              type="number"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              placeholder="e.g. 28.6139"
              step="any"
              className="bg-secondary/50 border-border/50 h-11 font-mono"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Longitude</Label>
            <Input
              type="number"
              value={lon}
              onChange={(e) => setLon(e.target.value)}
              placeholder="e.g. 77.2090"
              step="any"
              className="bg-secondary/50 border-border/50 h-11 font-mono"
            />
          </div>
        </div>

        {/* Role selector */}
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground uppercase tracking-wider">Authority Profile</Label>
          <div className="relative">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full h-11 rounded-lg bg-secondary/50 border border-border/50 px-3 text-sm text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        {/* Language selector */}
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <Globe className="h-3 w-3" /> Language
          </Label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setLangRegion('india')}
              className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors ${langRegion === 'india' ? 'bg-primary/15 text-primary border border-primary/30' : 'bg-secondary/50 text-muted-foreground border border-border/50'}`}
            >
              India ({Object.keys(INDIAN_LANGUAGES).length})
            </button>
            <button
              type="button"
              onClick={() => setLangRegion('global')}
              className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors ${langRegion === 'global' ? 'bg-primary/15 text-primary border border-primary/30' : 'bg-secondary/50 text-muted-foreground border border-border/50'}`}
            >
              International ({Object.keys(GLOBAL_LANGUAGES).length})
            </button>
          </div>
          <div className="relative">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full h-11 rounded-lg bg-secondary/50 border border-border/50 px-3 text-sm text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {Object.keys(langDict).map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        {/* Device Linking */}
        <details className="group" open={showDeviceLink} onToggle={(e) => setShowDeviceLink((e.target as HTMLDetailsElement).open)}>
          <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground transition-colors flex items-center gap-2">
            <Phone className="h-3 w-3" /> Link Device (Optional - for SMS SOS)
          </summary>
          <div className="mt-3 flex gap-2">
            <div className="relative w-32">
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-full h-10 rounded-lg bg-secondary/50 border border-border/50 px-2 text-xs text-foreground appearance-none focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {Object.entries(COUNTRY_CODES).map(([country, code]) => (
                  <option key={country} value={country}>{code} {country}</option>
                ))}
              </select>
            </div>
            <Input
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="Phone number"
              className="bg-secondary/50 border-border/50 h-10 flex-1 font-mono"
            />
          </div>
        </details>

        {/* Revive Session */}
        <details className="group" open={showRevive} onToggle={(e) => setShowRevive((e.target as HTMLDetailsElement).open)}>
          <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground transition-colors flex items-center gap-2">
            <KeyRound className="h-3 w-3" /> Revive Previous Mission
          </summary>
          <div className="mt-3 space-y-2">
            <div className="flex gap-2">
              <Input
                value={reviveId}
                onChange={(e) => setReviveId(e.target.value)}
                placeholder="Enter Emergency ID (e.g. EM-ABC123)"
                className="bg-secondary/50 border-border/50 h-10 flex-1 font-mono"
              />
              <Button onClick={handleReviveSession} variant="outline" className="h-10 bg-transparent">
                Revive
              </Button>
            </div>
            {sessions.length > 0 && (
              <div className="space-y-1 mt-2">
                <p className="text-[10px] text-muted-foreground font-mono">Recent Sessions:</p>
                {sessions.slice(0, 3).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setCity(s.city)
                      setLat(String(s.lat))
                      setLon(String(s.lon))
                      setRole(s.role)
                      setShowRevive(false)
                    }}
                    className="w-full flex items-center gap-2 p-2 rounded-lg bg-secondary/30 hover:bg-secondary/60 transition-colors text-left"
                  >
                    <History className="h-3 w-3 text-primary flex-shrink-0" />
                    <span className="text-xs text-foreground flex-1 truncate">{s.title || s.city}</span>
                    <span className="text-[9px] text-muted-foreground font-mono">{s.emergencyId}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </details>

        {/* Errors */}
        {errors.length > 0 && (
          <div className="space-y-1">
            {errors.map((err) => (
              <p key={err} className="text-xs text-red-400">{err}</p>
            ))}
          </div>
        )}

        {/* Common locations helper */}
        <details className="group">
          <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground transition-colors">
            Need help finding coordinates?
          </summary>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
            {[
              { name: 'New Delhi', lat: 28.6139, lon: 77.209 },
              { name: 'New York', lat: 40.7128, lon: -74.006 },
              { name: 'Tokyo', lat: 35.6762, lon: 139.6503 },
              { name: 'London', lat: 51.5074, lon: -0.1278 },
              { name: 'Mumbai', lat: 19.076, lon: 72.8777 },
              { name: 'Sydney', lat: -33.8688, lon: 151.2093 },
              { name: 'Bhubaneswar', lat: 20.2961, lon: 85.8245 },
              { name: 'Los Angeles', lat: 34.0522, lon: -118.2437 },
            ].map((loc) => (
              <button
                key={loc.name}
                type="button"
                onClick={() => {
                  setCity(loc.name)
                  setLat(String(loc.lat))
                  setLon(String(loc.lon))
                }}
                className="text-left p-2 rounded-lg bg-secondary/30 hover:bg-secondary/60 transition-colors"
              >
                <span className="text-foreground font-medium">{loc.name}</span>
                <br />
                <span className="font-mono text-[10px]">{loc.lat}, {loc.lon}</span>
              </button>
            ))}
          </div>
        </details>

        <Button
          onClick={handleSubmit}
          className="w-full h-12 text-sm font-semibold tracking-wide gap-2"
        >
          <Lock className="h-4 w-4" />
          LOCK LOCATION & PROCEED
        </Button>
      </div>
    </div>
  )
}
