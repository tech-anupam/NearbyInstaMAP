import { useState, useMemo } from 'react'
import { MapPin, Search, ExternalLink, ChevronRight, Camera, Users } from 'lucide-react'
import { useMapStore } from '../../store/useMapStore'
import Fuse from 'fuse.js'

export default function PlaceList() {
  const { places, selectedPlace, setSelectedPlace, setMapCenter, setMapZoom, setImportPlace } = useMapStore()
  const [query, setQuery] = useState('')

  const fuse = useMemo(() => new Fuse(places, { keys: ['name', 'address', 'city', 'country'], threshold: 0.4 }), [places])
  const filtered = query ? fuse.search(query).map(r => r.item) : places

  if (places.length === 0) {
    return (
      <div className="p-6 flex flex-col items-center justify-center gap-3 text-center">
        <MapPin className="w-10 h-10 text-white/40" />
        <p className="text-sm font-semibold text-white/50">No places yet</p>
        <p className="text-xs text-white/30">Import Instagram location JSON to see places here</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-white/[0.05]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
          <input
            className="input-glass pl-9 text-sm"
            placeholder={`Search ${places.length} places...`}
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {filtered.map(p => (
          <div
            key={p.id}
            onClick={() => { setSelectedPlace(p); setMapCenter([p.lng, p.lat]); setMapZoom(15) }}
            className={`px-3 py-3 border-b border-white/[0.03] cursor-pointer transition-colors hover:bg-white/[0.03] ${selectedPlace?.id === p.id ? 'bg-pink-500/10 border-l-2 border-l-pink-500' : ''}`}
          >
            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5" style={{ background: 'linear-gradient(135deg,#833AB4,#E1306C)' }}>
                <MapPin className="w-3.5 h-3.5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white/90 truncate">{p.name}</span>
                  <ChevronRight className="w-3 h-3 text-white/20 shrink-0 ml-1" />
                </div>
                {(p.address || p.city) && (
                  <p className="text-xs text-white/40 truncate mt-0.5">{[p.address, p.city, p.country].filter(Boolean).join(', ')}</p>
                )}
                <div className="flex items-center gap-2 mt-1.5">
                  {p.media_count !== undefined && p.media_count > 0 && (
                    <span className="text-[10.5px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1" style={{ background: 'rgba(225,48,108,0.12)', color: '#E1306C' }}>
                      <Camera className="w-3 h-3" />
                      <span>{p.media_count.toLocaleString()}</span>
                    </span>
                  )}
                  {p.category && (
                    <span className="text-[10.5px] text-white/35 truncate">{p.category}</span>
                  )}
                  {p.id && (
                    <div className="ml-auto flex items-center gap-2" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => setImportPlace(p)}
                        className="text-white/20 hover:text-pink-400 transition-colors"
                        title="Load Tagged Accounts"
                      >
                        <Users className="w-3 h-3" />
                      </button>
                      <a
                        href={`https://www.instagram.com/explore/locations/${p.id}/`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white/20 hover:text-pink-400 transition-colors"
                        title="View Location Page"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
