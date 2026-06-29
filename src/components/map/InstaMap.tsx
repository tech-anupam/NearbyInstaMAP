import { useState, useRef, useEffect, useCallback } from 'react'
import maplibregl from 'maplibre-gl'
import Supercluster from 'supercluster'
import { useMapStore } from '../../store/useMapStore'
import type { IGPlace, IGAccount } from '../../types/instagram'
import { Map, MapPin, Target, CircleDot, Plus, Minus, Maximize2 } from 'lucide-react'

const STYLES: Record<string, { label: string; url: string; maxZoom: number }> = {
  dark: { label: 'Dark Mode', url: 'https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png', maxZoom: 20 },
  streets: { label: 'OSM Streets', url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', maxZoom: 19 },
  satellite: { label: 'Google Satellite', url: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', maxZoom: 22 },
  esri_sat: { label: 'Esri Satellite', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', maxZoom: 20 },
  esri_topo: { label: 'Esri Topography', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', maxZoom: 20 },
  natgeo: { label: 'NatGeo Map', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/NatGeo_World_Map/MapServer/tile/{z}/{y}/{x}', maxZoom: 16 },
  light: { label: 'Light Mode', url: 'https://basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png', maxZoom: 20 },
}

function buildMapStyle(name: string) {
  const styleConf = STYLES[name]
  return {
    version: 8 as const,
    sources: { tiles: { type: 'raster' as const, tiles: [styleConf.url], tileSize: 256, maxzoom: styleConf.maxZoom } },
    layers: [{ id: 'raster', type: 'raster' as const, source: 'tiles', minzoom: 0, maxzoom: 22 }],
  }
}

function placePopupHTML(p: IGPlace) {
  const fbUrl = `https://www.facebook.com/profile.php?id=${p.id}`
  const igUrl = `https://www.instagram.com/explore/locations/${p.id}/`
  const escName = p.name.replace(/'/g, "\\'")

  return `<div style="font-family:'Inter',system-ui,sans-serif;padding:16px;min-width:220px;display:flex;flex-direction:column;align-items:center;text-align:center">
    <div style="font-family:'Outfit',sans-serif;font-weight:900;font-size:15px;color:white;margin-bottom:2px">${p.name}</div>
    ${p.address ? `<div style="font-size:10px;color:rgba(255,255,255,0.4);margin-bottom:12px;max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.address}</div>` : '<div style="margin-bottom:8px"></div>'}
    <div style="display:flex;justify-content:center;gap:24px;margin-bottom:14px">
      <a href="${fbUrl}" target="_blank" title="Facebook Location" style="display:inline-block;transition:transform 0.2s" onmouseover="this.style.transform='scale(1.15)'" onmouseout="this.style.transform='scale(1)'">
        <svg width="42" height="42" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="12" fill="#1877F2"/>
          <path d="M13.8 12H12.3V17H10.2V12H9.2V10.3H10.2V9.3C10.2 7.7 11.2 6.8 12.6 6.8C13.3 6.8 13.9 6.8 14 6.9V8.6H13C12.2 8.6 12.1 8.9 12.1 9.4V10.3H14L13.8 12Z" fill="white"/>
        </svg>
      </a>
      <a href="${igUrl}" target="_blank" title="Instagram Location" style="display:inline-block;transition:transform 0.2s" onmouseover="this.style.transform='scale(1.15)'" onmouseout="this.style.transform='scale(1)'">
        <svg width="42" height="42" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="ig-popup-grad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#FED373"/>
              <stop offset="25%" stop-color="#F15245"/>
              <stop offset="50%" stop-color="#D92E7F"/>
              <stop offset="75%" stop-color="#9B3CB7"/>
              <stop offset="100%" stop-color="#3757DB"/>
            </linearGradient>
          </defs>
          <rect width="24" height="24" rx="5.5" fill="url(#ig-popup-grad)"/>
          <path d="M12 6.9C9.2 6.9 6.9 9.2 6.9 12C6.9 14.8 9.2 17.1 12 17.1C14.8 17.1 17.1 14.8 17.1 12C17.1 9.2 14.8 6.9 12 6.9ZM12 15.3C10.2 15.3 8.7 13.8 8.7 12C8.7 10.2 10.2 8.7 12 8.7C13.8 8.7 15.3 10.2 15.3 12C15.3 13.8 13.8 15.3 12 15.3ZM17.3 5.4C16.6 5.4 16.1 5.9 16.1 6.6C16.1 7.3 16.6 7.8 17.3 7.8C18 7.8 18.5 7.3 18.5 6.6C18.5 5.9 18 5.4 17.3 5.4Z" fill="white"/>
        </svg>
      </a>
    </div>
    <div style="width:100%;height:1px;background:rgba(255,255,255,0.08);margin-bottom:10px"></div>
    <button onclick="window.instaMapLoadAccounts('${p.id}', '${escName}')" style="font-family:'Outfit',sans-serif;width:100%;padding:7.5px 12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);color:rgba(255,255,255,0.85);font-size:10.5px;font-weight:700;border-radius:8px;cursor:pointer;transition:all 0.2s" onmouseover="this.style.background='rgba(255,255,255,0.1)';this.style.color='white';this.style.borderColor='rgba(255,255,255,0.2)'" onmouseout="this.style.background='rgba(255,255,255,0.06)';this.style.color='rgba(255,255,255,0.85)';this.style.borderColor='rgba(255,255,255,0.12)'">
      Load Tagged Accounts
    </button>
  </div>`
}

function accountPopupHTML(a: IGAccount) {
  return `<div style="font-family:'Inter',system-ui,sans-serif;padding:12px;min-width:200px">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
      ${a.profile_pic_url ? `<img src="${a.profile_pic_url}" referrerpolicy="no-referrer" style="width:36px;height:36px;border-radius:50%;object-fit:cover;border:2px solid rgba(255,255,255,0.2)" onerror="this.style.display='none'" />` : ''}
      <div>
        <div style="font-family:'Outfit',sans-serif;font-weight:800;font-size:13px;color:white">@${a.username}</div>
        ${a.full_name ? `<div style="font-size:10px;color:rgba(255,255,255,0.4)">${a.full_name}</div>` : ''}
      </div>
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
      <span style="font-family:'Outfit',sans-serif;font-size:10px;font-weight:700;padding:2px 8px;border-radius:99px;${a.is_private ? 'background:rgba(239,68,68,0.15);color:#f87171;border:1px solid rgba(239,68,68,0.3)' : 'background:rgba(59,130,246,0.15);color:#60a5fa;border:1px solid rgba(59,130,246,0.3)'}">${a.is_private ? '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-1px;margin-right:3px"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>Private' : '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-1px;margin-right:3px"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>Public'}</span>
      ${a.is_verified ? `<span style="font-family:'Outfit',sans-serif;font-size:10px;font-weight:700;padding:2px 8px;border-radius:99px;background:rgba(16,185,129,0.15);color:#34d399;border:1px solid rgba(16,185,129,0.3)">✓ Verified</span>` : ''}
    </div>
    ${a.follower_count ? `<div style="font-size:10px;color:rgba(255,255,255,0.4);margin-bottom:6px">${a.follower_count.toLocaleString()} followers</div>` : ''}
    ${a.source_place_name ? `<div style="font-size:10px;color:rgba(255,255,255,0.3)">Found at: ${a.source_place_name}</div>` : ''}
    <a href="https://www.instagram.com/${a.username}/" target="_blank" style="font-family:'Outfit',sans-serif;display:inline-block;margin-top:8px;font-size:10px;color:#E1306C;font-weight:600;text-decoration:none">View Profile →</a>
  </div>`
}

export default function InstaMap() {
  const {
    places,
    accounts,
    mapCenter,
    mapZoom,
    setSelectedPlace,
    setSelectedAccount,
    setMapCenter,
    setMapZoom,
    scanCoords,
    setScanCoords,
    showPlacesLayer,
    showAccountsLayer,
    flyToCoords,
    setFlyToCoords,
    setImportPlace
  } = useMapStore()

  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const markersRef = useRef<maplibregl.Marker[]>([])
  const scanPinRef = useRef<maplibregl.Marker | null>(null)
  const loadedRef = useRef(false)
  const renderRef = useRef<((m: maplibregl.Map) => void) | null>(null)
  const [style, setStyle] = useState('dark')
  const [showStyles, setShowStyles] = useState(false)
  const [locating, setLocating] = useState(false)
  const [showRadius, setShowRadius] = useState(true)

  useEffect(() => {
    (window as any).instaMapLoadAccounts = (id: string, name: string) => {
      const p = places.find(item => item.id === id)
      if (p) {
        setImportPlace(p)
      } else {
        setImportPlace({ id, name, lat: 0, lng: 0 })
      }
    }
    return () => {
      delete (window as any).instaMapLoadAccounts
    }
  }, [places, setImportPlace])

  const clearMarkers = useCallback(() => {
    markersRef.current.forEach(m => m.remove())
    markersRef.current = []
  }, [])

  const renderMarkers = useCallback((map: maplibregl.Map) => {
    clearMarkers()

    if (showPlacesLayer) {
      places.forEach(p => {
        if (!p.lat || !p.lng) return
        const el = document.createElement('div')
        el.className = 'place-marker'
        el.innerHTML = `<div class="place-marker-inner"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg></div>`
        const popup = new maplibregl.Popup({ offset: 10, closeButton: true, maxWidth: '280px' }).setHTML(placePopupHTML(p))
        const m = new maplibregl.Marker({ element: el, anchor: 'center' })
          .setLngLat([p.lng, p.lat])
          .setPopup(popup)
          .addTo(map)
        el.addEventListener('click', () => setSelectedPlace(p))
        markersRef.current.push(m)
      })
    }
  }, [places, accounts, clearMarkers, setSelectedPlace, setSelectedAccount, showPlacesLayer, showAccountsLayer])

  useEffect(() => { renderRef.current = renderMarkers }, [renderMarkers])

  useEffect(() => {
    if (!containerRef.current) return
    containerRef.current.innerHTML = ''
    if (mapRef.current) { mapRef.current.remove(); mapRef.current = null }

    const initialScale = Math.max(0.4, Math.min(2.5, Math.pow(1.15, mapZoom - 12)))
    containerRef.current.style.setProperty('--map-zoom-scale', String(initialScale))

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: buildMapStyle(style) as maplibregl.StyleSpecification,
      center: mapCenter,
      zoom: mapZoom,
      maxZoom: 22,
      attributionControl: false,
    })

    map.on('zoom', () => {
      const scale = Math.max(0.4, Math.min(2.5, Math.pow(1.15, map.getZoom() - 12)))
      containerRef.current?.style.setProperty('--map-zoom-scale', String(scale))
    })

    mapRef.current = map
    loadedRef.current = false

    map.on('load', () => {
      loadedRef.current = true
      renderRef.current?.(map)

      const scanEl = document.createElement('div')
      scanEl.className = 'scan-target-pin-custom'
      scanEl.innerHTML = `<div class="scan-target-pin-custom-inner"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg></div>`

      const scanPin = new maplibregl.Marker({ element: scanEl, draggable: true })
        .setLngLat([scanCoords.lng, scanCoords.lat])
        .addTo(map)

      scanPin.on('dragend', () => {
        const ll = scanPin.getLngLat()
        setScanCoords({ lat: ll.lat, lng: ll.lng })
      })

      scanPinRef.current = scanPin
    })

    map.on('click', (e) => {
      const target = e.originalEvent.target as HTMLElement
      if (target && target.tagName === 'CANVAS') {
        const { lng, lat } = e.lngLat
        setScanCoords({ lat, lng })
      }
    })

    map.on('moveend', () => {
      if (loadedRef.current) {
        const c = map.getCenter()
        setMapCenter([c.lng, c.lat])
        setMapZoom(map.getZoom())
        renderRef.current?.(mapRef.current!)
      }
    })
    map.on('zoomend', () => { if (loadedRef.current) renderRef.current?.(mapRef.current!) })

    return () => {
      clearMarkers()
      if (scanPinRef.current) scanPinRef.current.remove()
      map.remove()
      mapRef.current = null
    }
  }, [style])

  useEffect(() => {
    if (!mapRef.current || !loadedRef.current) return
    renderRef.current?.(mapRef.current)
  }, [places, accounts, showPlacesLayer, showAccountsLayer])

  useEffect(() => {
    if (!mapRef.current || !flyToCoords) return
    mapRef.current.flyTo({
      center: [flyToCoords.lng, flyToCoords.lat],
      zoom: flyToCoords.zoom ?? mapRef.current.getZoom(),
      duration: 300
    })
    setFlyToCoords(null)
  }, [flyToCoords, setFlyToCoords])

  useEffect(() => {
    if (scanPinRef.current) {
      scanPinRef.current.setLngLat([scanCoords.lng, scanCoords.lat])
    }
  }, [scanCoords.lat, scanCoords.lng])

  const handleZoomIn = () => mapRef.current?.zoomIn({ duration: 200 })
  const handleZoomOut = () => mapRef.current?.zoomOut({ duration: 200 })
  const handleFullscreen = () => {
    if (!containerRef.current) return
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {})
    } else {
      document.exitFullscreen().catch(() => {})
    }
  }

  const handleLocate = () => {
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude: lat, longitude: lng } = pos.coords
      setScanCoords({ lat, lng })
      setFlyToCoords({ lat, lng, zoom: 14 })
      setLocating(false)
    }, () => setLocating(false), { enableHighAccuracy: true })
  }

  const fitAll = () => {
    const coords: [number, number][] = places.filter(p => p.lat && p.lng).map(p => [p.lng, p.lat])
    if (coords.length === 0) return
    if (coords.length === 1) { mapRef.current?.flyTo({ center: coords[0], zoom: 14 }); return }
    const bounds = new maplibregl.LngLatBounds(coords[0], coords[0])
    coords.forEach(c => bounds.extend(c))
    mapRef.current?.fitBounds(bounds, { padding: 80, maxZoom: 14, duration: 300 })
  }

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="absolute inset-0" />

      <div className="absolute top-[62px] left-4 z-10 flex flex-col gap-2">
        <div className="relative">
          <button
            onClick={() => setShowStyles(!showStyles)}
            className="glass-strong rounded-xl px-3 py-2 flex items-center gap-2 text-xs font-bold text-white/80 hover:text-white transition-colors"
          >
            <Map className="w-3.5 h-3.5" />
            {STYLES[style].label}
          </button>
          {showStyles && (
            <div className="absolute top-full left-0 mt-1.5 glass-strong rounded-xl p-1.5 flex flex-col gap-0.5 min-w-[130px] z-20">
              {Object.entries(STYLES).map(([k, v]) => (
                <button
                  key={k}
                  onClick={() => { setStyle(k); setShowStyles(false) }}
                  className={`text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${k === style ? 'bg-pink-500/20 text-pink-400' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="absolute top-[72px] right-3 z-10 flex flex-col gap-1 px-1 py-1 rounded-xl glass-strong shadow-2xl">
        <button
          onClick={handleZoomIn}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:bg-white/5 transition-colors"
          title="Zoom In"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          onClick={handleZoomOut}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:bg-white/5 transition-colors"
          title="Zoom Out"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          onClick={handleFullscreen}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:bg-white/5 transition-colors"
          title="Fullscreen"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
        <div className="w-6 h-px bg-white/10 mx-auto my-0.5"></div>
        <button
          onClick={handleLocate}
          className={`w-8 h-8 rounded-lg flex items-center justify-center hover:text-white hover:bg-white/5 transition-colors ${locating ? 'animate-pulse text-pink-400' : 'text-white/60'}`}
          title="My Location"
        >
          <MapPin className="w-4 h-4" />
        </button>
        <button
          onClick={fitAll}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:bg-white/5 transition-colors"
          title="Fit All"
        >
          <Target className="w-4 h-4" />
        </button>
        <button
          onClick={() => setShowRadius(!showRadius)}
          className={`w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/5 transition-colors ${showRadius ? 'text-pink-400' : 'text-white/40'}`}
          title="Toggle Radius Circle"
        >
          <CircleDot className="w-4 h-4" />
        </button>
      </div>

      <div className="absolute bottom-8 left-3 z-10 glass-strong rounded-full px-4 py-2 flex items-center gap-4 text-[11px] font-bold">
        <span className="text-white/40">Lat: <span className="text-white/70">{mapCenter[1].toFixed(5)}</span></span>
        <span className="text-white/40">Lng: <span className="text-white/70">{mapCenter[0].toFixed(5)}</span></span>
        <span className="text-white/40">Zoom: <span className="text-white/70">{mapZoom.toFixed(1)}</span></span>
      </div>
    </div>
  )
}
