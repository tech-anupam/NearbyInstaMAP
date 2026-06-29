import { useState, useEffect, useCallback } from 'react'
import { Search, Crosshair, ChevronRight, Loader2, Upload, Trash2 } from 'lucide-react'
import { useMapStore } from '../../store/useMapStore'
import { parseCoords } from '../../lib/geo'

interface GeocodeResult {
  place_id: number
  display_name: string
  lat: string
  lon: string
}

export default function CoordPanel() {
  const { scanCoords, setSearchQuery, setMapCenter, setMapZoom, setShowUrlPanel, setScanCoords, setShowImport, clearAll, places, accounts } = useMapStore()
  const [coordsInput, setCoordsInput] = useState(`${scanCoords.lat.toFixed(6)}, ${scanCoords.lng.toFixed(6)}`)
  const [searchQueryText, setSearchQueryText] = useState('')
  const [searchResults, setSearchResults] = useState<GeocodeResult[]>([])
  const [radius, setRadius] = useState(1000)
  const [error, setError] = useState('')
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    setCoordsInput(`${scanCoords.lat.toFixed(6)}, ${scanCoords.lng.toFixed(6)}`)
  }, [scanCoords.lat, scanCoords.lng])

  const triggerSearch = useCallback(async (q: string) => {
    if (q.trim().length < 3) {
      setSearchResults([])
      return
    }
    setSearching(true)
    setError('')
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=5`)
      const data = await res.json()
      setSearchResults(data)
    } catch {
      setError('Geocoding search failed. Check your network.')
    } finally {
      setSearching(false)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQueryText) triggerSearch(searchQueryText)
      else setSearchResults([])
    }, 500)
    return () => clearTimeout(timer)
  }, [searchQueryText, triggerSearch])

  const selectSearchResult = (item: GeocodeResult) => {
    const lat = parseFloat(item.lat)
    const lng = parseFloat(item.lon)
    setScanCoords({ lat, lng })
    setMapCenter([lng, lat])
    setMapZoom(14)
    setSearchQueryText('')
    setSearchResults([])
  }

  const handleGenerate = () => {
    const coords = parseCoords(coordsInput)
    if (!coords) {
      setError('Invalid coordinates. Format: lat, lng')
      return
    }
    setError('')
    setScanCoords(coords)
    setSearchQuery({ lat: coords.lat, lng: coords.lng, radius, timestamp: Date.now() })
    setMapCenter([coords.lng, coords.lat])
    setMapZoom(14)
    setShowUrlPanel(true)
  }

  const handleGeolocate = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(pos => {
      const lat = pos.coords.latitude
      const lng = pos.coords.longitude
      setScanCoords({ lat, lng })
      setMapCenter([lng, lat])
    })
  }

  const handleManualCoordsChange = (val: string) => {
    setCoordsInput(val)
    const parsed = parseCoords(val)
    if (parsed) {
      setScanCoords(parsed)
    }
  }

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="relative">
        <label className="text-xs font-bold text-white/40 uppercase tracking-wider mb-2 block">Search Area / Place Name</label>
        <div className="relative">
          <input
            className="input-glass pl-9"
            placeholder="Search city, area..."
            value={searchQueryText}
            onChange={e => setSearchQueryText(e.target.value)}
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          {searching && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-pink-400 animate-spin" />}
        </div>
        {searchResults.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 glass-strong rounded-xl overflow-hidden z-50 flex flex-col max-h-48 overflow-y-auto">
            {searchResults.map(item => (
              <button
                key={item.place_id}
                onClick={() => selectSearchResult(item)}
                className="text-left px-3 py-2 text-xs hover:bg-white/5 border-b border-white/[0.03] text-white/80 transition-colors truncate"
              >
                {item.display_name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <label className="text-xs font-bold text-white/40 uppercase tracking-wider mb-2 block">Scan Center Coordinates</label>
        <div className="relative">
          <input
            className="input-glass pr-10 font-mono text-xs"
            placeholder="28.6139, 77.2090"
            value={coordsInput}
            onChange={e => handleManualCoordsChange(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleGenerate()}
          />
          <button onClick={handleGeolocate} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-pink-400 transition-colors" title="Use my location">
            <Crosshair className="w-4 h-4" />
          </button>
        </div>
        {error && <p className="text-xs text-red-400 mt-1.5">{error}</p>}
      </div>

      <div>
        <label className="text-xs font-bold text-white/40 uppercase tracking-wider mb-2 block">
          Radius: <span className="text-pink-400">{radius >= 1000 ? `${radius / 1000}km` : `${radius}m`}</span>
        </label>
        <input
          type="range" min={100} max={5000} step={100}
          value={radius}
          onChange={e => setRadius(Number(e.target.value))}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
          style={{ background: `linear-gradient(to right, #E1306C ${((radius - 100) / 4900) * 100}%, rgba(255,255,255,0.1) 0%)` }}
        />
        <div className="flex justify-between text-[10px] text-white/20 mt-1">
          <span>100m</span><span>1km</span><span>2.5km</span><span>5km</span>
        </div>
      </div>

      <button onClick={handleGenerate} className="btn-primary flex items-center justify-center gap-2">
        <Search className="w-4 h-4" />
        Generate Endpoints
      </button>

      <div className="border-t border-white/[0.06] pt-4 mt-2 flex flex-col gap-2">
        <button
          onClick={() => setShowImport(true)}
          className="btn-glass flex items-center justify-center gap-2 text-xs w-full py-2.5"
        >
          <Upload className="w-3.5 h-3.5 text-purple-400" />
          <span>Import Instagram JSON</span>
        </button>

        {(places.length > 0 || accounts.length > 0) && (
          <button
            onClick={clearAll}
            className="flex items-center justify-center gap-1.5 text-[10px] text-red-400/70 hover:text-red-400 font-semibold py-1 mt-1 transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear Existing Data ({places.length} places, {accounts.length} users)</span>
          </button>
        )}
      </div>
    </div>
  )
}
