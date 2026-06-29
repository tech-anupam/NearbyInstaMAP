import { useState, useEffect, useCallback, useRef } from 'react'
import { Search, Loader2, X, MapPin, Users, BarChart3, LayoutGrid, Clipboard, Eye, EyeOff } from 'lucide-react'
import InstaMap from '../components/map/InstaMap'
import { useMapStore } from '../store/useMapStore'
import { parseAnyJSON } from '../lib/parser'
import PlaceList from '../components/panels/PlaceList'
import AccountList from '../components/panels/AccountList'
import AnalyticsPanel from '../components/panels/AnalyticsPanel'

interface GeocodeResult {
  place_id: number
  display_name: string
  lat: string
  lon: string
}

export default function DashboardPage() {
  const {
    places,
    accounts,
    scanCoords,
    setScanCoords,
    addPlaces,
    addAccounts,
    activeTab,
    setActiveTab,
    showPlacesLayer,
    showAccountsLayer,
    setShowPlacesLayer,
    setShowAccountsLayer,
    setFlyToCoords,
    importPlace,
    setImportPlace
  } = useMapStore()

  const bookmarkletRef = useRef<HTMLAnchorElement>(null)
  const [showModal, setShowModal] = useState(false)
  const [showDetails, setShowDetails] = useState(false)
  const [searchQueryText, setSearchQueryText] = useState('')
  const [searchResults, setSearchResults] = useState<GeocodeResult[]>([])
  const [searching, setSearching] = useState(false)
  const [pasteData, setPasteData] = useState('')
  const [modalError, setModalError] = useState('')
  const [copiedUrl, setCopiedUrl] = useState(false)
  const [copiedBookmarklet, setCopiedBookmarklet] = useState(false)
  const [copiedConsoleScript, setCopiedConsoleScript] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 4000)
  }, [])

  useEffect(() => {
    const handleUrlImport = () => {
      const hash = window.location.hash
      if (hash.includes('?import=')) {
        const parts = hash.split('?import=')
        if (parts[1]) {
          try {
            const decoded = decodeURIComponent(parts[1])
            const { places: parsedPlaces, accounts: parsedAccounts } = parseAnyJSON(decoded)
            if (parsedPlaces.length > 0 || parsedAccounts.length > 0) {
              addPlaces(parsedPlaces)
              addAccounts(parsedAccounts)
              showToast(`Imported ${parsedPlaces.length} places & ${parsedAccounts.length} tagged accounts!`)
              setActiveTab(parsedAccounts.length > 0 ? 'accounts' : 'places')
              setShowDetails(true)
              const firstLoc = parsedPlaces[0]
              if (firstLoc && firstLoc.lat && firstLoc.lng) {
                setFlyToCoords({ lat: firstLoc.lat, lng: firstLoc.lng, zoom: 14 })
              }
              window.location.hash = '#/dashboard'
            }
          } catch { }
        }
      }
    }
    handleUrlImport()
    window.addEventListener('hashchange', handleUrlImport)
    return () => window.removeEventListener('hashchange', handleUrlImport)
  }, [addPlaces, addAccounts, showToast, setActiveTab, setFlyToCoords])

  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
      const activeEl = document.activeElement
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) {
        return
      }
      const text = e.clipboardData?.getData('text')
      if (text && text.trim()) {
        try {
          const { places: parsedPlaces, accounts: parsedAccounts } = parseAnyJSON(text)
          if (parsedPlaces.length > 0 || parsedAccounts.length > 0) {
            addPlaces(parsedPlaces)
            addAccounts(parsedAccounts)
            showToast(`Pasted & mapped ${parsedPlaces.length} places & ${parsedAccounts.length} tagged accounts!`)
            setActiveTab(parsedAccounts.length > 0 ? 'accounts' : 'places')
            setShowDetails(true)
            const firstLoc = parsedPlaces[0]
            if (firstLoc && firstLoc.lat && firstLoc.lng) {
              setFlyToCoords({ lat: firstLoc.lat, lng: firstLoc.lng, zoom: 14 })
            }
          }
        } catch { }
      }
    }
    window.addEventListener('paste', handleGlobalPaste)
    return () => window.removeEventListener('paste', handleGlobalPaste)
  }, [addPlaces, addAccounts, showToast, setActiveTab, setFlyToCoords])

  const bookmarkletCode = `javascript:(function(){let p="";document.querySelectorAll("script").forEach(s=>{let t=s.innerText;if(t.includes("location_info")||t.includes("xdt_api__v1__locations__web_info")||t.includes("edge_location_to_media")){p=t;}});if(!p)p=document.documentElement.outerHTML;window.location.href="${window.location.origin}/#/dashboard?import="+encodeURIComponent(p);})()`

  const handleCopyBookmarklet = () => {
    navigator.clipboard.writeText(bookmarkletCode)
    setCopiedBookmarklet(true)
    setTimeout(() => setCopiedBookmarklet(false), 2000)
  }

  const consoleScriptCode = `(function() {
  const places = [];
  const accounts = [];
  const seenPlaces = new Set();
  const seenAccounts = new Set();
  const seenObjects = new Set();

  function scan(obj) {
    try {
      if (!obj || typeof obj !== 'object' || seenObjects.has(obj)) return;
      seenObjects.add(obj);
      
      if (Array.isArray(obj)) {
        obj.forEach(scan);
        return;
      }

      const lat = obj.lat || obj.latitude;
      const lng = obj.lng || obj.longitude;
      const name = obj.name || obj.title;
      const id = obj.id || obj.pk || obj.external_id;

      if (lat && lng && name && id) {
        const key = String(id);
        if (!seenPlaces.has(key)) {
          seenPlaces.add(key);
          places.push({
            id: key,
            name: String(name),
            lat: Number(lat),
            lng: Number(lng),
            address: String(obj.address || ''),
            city: String(obj.city || ''),
            media_count: Number(obj.media_count || 0)
          });
        }
      }

      const username = obj.username;
      const userId = obj.pk || obj.id;
      if (username && userId) {
        const key = String(username).toLowerCase();
        if (!seenAccounts.has(key)) {
          seenAccounts.add(key);
          accounts.push({
            id: String(userId),
            username: String(username),
            full_name: String(obj.full_name || ''),
            profile_pic_url: String(obj.profile_pic_url || ''),
            is_verified: Boolean(obj.is_verified)
          });
        }
      }

      for (const key in obj) {
        try {
          if (Object.prototype.hasOwnProperty.call(obj, key)) {
            scan(obj[key]);
          }
        } catch(e) {}
      }
    } catch(e) {}
  }

  document.querySelectorAll('script').forEach(script => {
    try {
      const content = script.innerText.trim();
      if (content.startsWith('{') || content.startsWith('[')) {
        scan(JSON.parse(content));
      } else {
        const matches = content.match(/\\{"config":[\\s\\S]*?\\}/g) || 
                        content.match(/\\{"graphql":[\\s\\S]*?\\}/g) ||
                        content.match(/\\{"requireLazy":[\\s\\S]*?\\}/g);
        if (matches) {
          matches.forEach(m => {
            try { scan(JSON.parse(m)); } catch(e) {}
          });
        }
      }
    } catch(e) {}
  });

  if (window.__additionalDataLoaded) {
    scan(window.__additionalDataLoaded);
  }
  if (window._sharedData) {
    scan(window._sharedData);
  }

  document.querySelectorAll('*').forEach(el => {
    const key = Object.keys(el).find(k => k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$'));
    if (!key) return;
    let fiber = el[key];
    while (fiber) {
      if (fiber.memoizedProps) scan(fiber.memoizedProps);
      if (fiber.memoizedState) scan(fiber.memoizedState);
      fiber = fiber.return;
    }
  });

  const result = { places, accounts };
  console.log(result);
  copy(JSON.stringify(result, null, 2));
  alert(\`Extraction complete! Found \${places.length} places and \${accounts.length} accounts. Saved to clipboard.\`);
})();`

  const handleCopyConsoleScript = () => {
    navigator.clipboard.writeText(consoleScriptCode)
    setCopiedConsoleScript(true)
    setTimeout(() => setCopiedConsoleScript(false), 2000)
  }

  useEffect(() => {
    if (bookmarkletRef.current) {
      bookmarkletRef.current.setAttribute('href', bookmarkletCode)
    }
  }, [bookmarkletCode])

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(pos => {
        const lat = pos.coords.latitude
        const lng = pos.coords.longitude
        setScanCoords({ lat, lng })
        setFlyToCoords({ lat, lng, zoom: 13 })
      }, () => { }, { enableHighAccuracy: true })
    }
  }, [setScanCoords, setFlyToCoords])

  const triggerSearch = useCallback(async (q: string) => {
    if (q.trim().length < 3) {
      setSearchResults([])
      return
    }
    setSearching(true)
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=5`)
      const data = await res.json()
      setSearchResults(data)
    } catch { } finally {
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
    setFlyToCoords({ lat, lng, zoom: 14 })
    setSearchQueryText('')
    setSearchResults([])
  }

  const searchUrl = `https://www.instagram.com/location_search/?latitude=${scanCoords.lat}&longitude=${scanCoords.lng}&count=30`
  const currentUrl = importPlace
    ? `https://www.instagram.com/explore/locations/${importPlace.id}/`
    : searchUrl

  const handleGetPlaceData = () => {
    window.open(currentUrl, '_blank')
  }

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(currentUrl)
    setCopiedUrl(true)
    setTimeout(() => setCopiedUrl(false), 2000)
  }

  const handleMapPlaces = () => {
    if (!pasteData.trim()) {
      setModalError('Please paste your Instagram data first.')
      return
    }
    try {
      const { places: parsedPlaces, accounts: parsedAccounts } = parseAnyJSON(pasteData)
      if (parsedPlaces.length === 0 && parsedAccounts.length === 0) {
        setModalError('No valid Instagram place or account data recognized in the pasted JSON.')
        return
      }
      addPlaces(parsedPlaces)
      addAccounts(parsedAccounts)
      showToast(`Mapped ${parsedPlaces.length} places & ${parsedAccounts.length} tagged accounts!`)
      setActiveTab(parsedAccounts.length > 0 ? 'accounts' : 'places')
      setShowDetails(true)
      const firstLoc = parsedPlaces[0]
      if (firstLoc && firstLoc.lat && firstLoc.lng) {
        setFlyToCoords({ lat: firstLoc.lat, lng: firstLoc.lng, zoom: 14 })
      }
      setPasteData('')
      setModalError('')
      if (importPlace) {
        setImportPlace(null)
      } else {
        setShowModal(false)
      }
    } catch {
      setModalError('Failed to parse JSON. Please ensure it is copy-pasted correctly.')
    }
  }

  const renderPanelHeader = () => (
    <div className="p-2.5 border-b border-white/[0.06] bg-black/40 flex flex-col gap-2">
      <div className="glass rounded-xl p-0.5 flex gap-0.5">
        {(['places', 'accounts', 'analytics'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-grow py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${activeTab === tab ? 'bg-pink-500/20 text-pink-400' : 'text-white/40 hover:text-white'
              }`}
          >
            {tab === 'places' && <MapPin className="w-3 h-3" />}
            {tab === 'accounts' && <Users className="w-3 h-3" />}
            {tab === 'analytics' && <BarChart3 className="w-3 h-3" />}
            <span className="capitalize">{tab}</span>
          </button>
        ))}
      </div>
      <div className="flex gap-1.5 justify-between">
        <button
          onClick={() => setShowPlacesLayer(!showPlacesLayer)}
          className={`flex-1 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 border ${showPlacesLayer ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' : 'text-white/20 border-transparent'
            }`}
        >
          {showPlacesLayer ? <Eye className="w-2.5 h-2.5" /> : <EyeOff className="w-2.5 h-2.5" />}
          <span>Places</span>
        </button>
        <button
          onClick={() => setShowAccountsLayer(!showAccountsLayer)}
          className={`flex-1 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 border ${showAccountsLayer ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25' : 'text-white/20 border-transparent'
            }`}
        >
          {showAccountsLayer ? <Eye className="w-2.5 h-2.5" /> : <EyeOff className="w-2.5 h-2.5" />}
          <span>Accounts</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="h-[calc(100vh-3.5rem)] w-full overflow-hidden flex relative">
      <div className="absolute inset-0 z-0">
        <InstaMap />
      </div>

      <div className="absolute top-4 left-4 right-4 z-30 pointer-events-auto flex gap-2 items-center sm:left-4 sm:right-auto sm:w-auto">
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2.5 bg-[#E1306C] text-white font-bold text-[11px] rounded-xl shadow-lg hover:bg-pink-600 transition-colors flex items-center gap-1.5 uppercase tracking-wider shrink-0"
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>Find Places</span>
        </button>

        <div className="relative flex-grow sm:flex-grow-0 sm:w-72">
          <div className="relative">
            <input
              className="w-full bg-black/85 backdrop-blur-md border border-white/10 px-4 py-2.5 rounded-xl text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#E1306C] transition-all"
              placeholder="Search location (e.g. Delhi)"
              value={searchQueryText}
              onChange={e => setSearchQueryText(e.target.value)}
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              {searching ? (
                <Loader2 className="w-3.5 h-3.5 text-pink-400 animate-spin" />
              ) : (
                <Search className="w-3.5 h-3.5 text-white/30" />
              )}
            </div>
          </div>
          {searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-black/90 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50 flex flex-col max-h-48 overflow-y-auto">
              {searchResults.map(item => (
                <button
                  key={item.place_id}
                  onClick={() => selectSearchResult(item)}
                  className="text-left px-3 py-2 text-xs hover:bg-white/5 border-b border-white/[0.05] text-white/80 transition-colors truncate"
                >
                  {item.display_name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="absolute bottom-4 right-4 z-10 pointer-events-auto">
        <button
          onClick={() => setShowDetails(!showDetails)}
          className={`w-10 h-10 rounded-lg bg-black/80 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all shadow-lg ${showDetails ? 'border-pink-500/50 text-pink-400' : ''
            }`}
          title="Toggle Details & Analytics"
        >
          <LayoutGrid className="w-4 h-4" />
        </button>
      </div>

      {showDetails && (
        <div className="absolute top-16 left-4 right-4 bottom-24 sm:left-auto sm:right-4 sm:w-80 pointer-events-auto z-20 flex flex-col">
          <div className="glass-strong rounded-2xl flex-1 flex flex-col overflow-hidden shadow-2xl">
            {renderPanelHeader()}
            <div className="flex-1 overflow-hidden bg-black/40">
              {activeTab === 'places' && <PlaceList />}
              {activeTab === 'accounts' && <AccountList />}
              {activeTab === 'analytics' && <AnalyticsPanel />}
            </div>
          </div>
        </div>
      )}

      {(showModal || importPlace) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-[#09090b] border border-white/10 rounded-xl overflow-hidden shadow-2xl relative">
            <div className="p-4 border-b border-white/[0.06] flex items-center justify-between">
              <span className="text-base font-black text-[#E1306C] uppercase tracking-wider">
                {importPlace ? `Get Tagged Accounts — ${importPlace.name}` : 'Get Instagram Places'}
              </span>
              <button
                onClick={() => {
                  setShowModal(false)
                  setImportPlace(null)
                  setModalError('')
                  setPasteData('')
                }}
                className="text-white/40 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 flex flex-col gap-5 overflow-y-auto max-h-[75vh]">
              <div className="text-sm text-white/80 leading-relaxed">
                <p>
                  <strong className="text-white font-semibold">InstaMap requires you to be logged in to Instagram</strong> on your browser to view location profiles.
                </p>
              </div>

              <div className="border border-pink-500/20 bg-pink-500/[0.03] rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black uppercase text-pink-400 tracking-wider">Option A: 1-Click Import (Recommended)</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 font-bold">Fastest</span>
                </div>
                <p className="text-xs text-white/70 leading-normal">
                  Drag the button below to your browser Bookmarks Bar. When viewing an Instagram location or search page, click it to automatically map data back to this dashboard.
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <a
                    ref={bookmarkletRef}
                    onClick={e => e.preventDefault()}
                    className="px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold text-xs uppercase tracking-wider rounded-lg shadow-md cursor-grab active:cursor-grabbing select-none transition-all duration-200"
                  >
                    Drag to Bookmarks Bar
                  </a>
                  <button
                    onClick={handleCopyBookmarklet}
                    className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white/80 hover:text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors"
                  >
                    {copiedBookmarklet ? 'Copied Script!' : 'Copy Bookmarklet Code'}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-px bg-white/10 flex-grow"></div>
                <span className="text-xs font-bold text-white/30 uppercase tracking-widest">OR</span>
                <div className="h-px bg-white/10 flex-grow"></div>
              </div>

              <div className="border border-white/5 bg-white/[0.01] rounded-xl p-4 flex flex-col gap-4">
                <span className="text-sm font-black uppercase text-zinc-400 tracking-wider">Option B: Manual Copy-Paste</span>
                <div className="flex flex-col gap-2">
                  <p className="text-xs text-white/70 leading-normal">
                    {importPlace
                      ? "Click the button below to open the Instagram Location page. View page source (Ctrl+U), copy everything (Ctrl+A, Ctrl+C), and paste it below."
                      : "Click the button below to open the search endpoint. Copy the JSON response and paste it below."}
                  </p>
                  <button
                    onClick={handleGetPlaceData}
                    className="w-full py-2.5 border border-[#E1306C]/60 text-[#E1306C] hover:bg-[#E1306C]/10 font-bold text-xs rounded-lg transition-colors uppercase tracking-widest text-center"
                  >
                    {importPlace ? 'Open Instagram Location' : 'Get Instagram Place Data'}
                  </button>
                  <div className="bg-[#030303] border border-white/5 p-3 rounded-lg flex items-center justify-between gap-3">
                    <span className="text-[11px] font-mono text-zinc-400 break-all select-all leading-relaxed">
                      {currentUrl}
                    </span>
                    <button
                      onClick={handleCopyUrl}
                      className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors shrink-0"
                      title="Copy URL"
                    >
                      {copiedUrl ? (
                        <span className="text-[10px] text-green-400 font-bold px-1">Copied</span>
                      ) : (
                        <Clipboard className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <textarea
                    className="w-full bg-[#030303] border border-white/10 rounded-lg p-3 text-sm font-mono text-white placeholder-white/30 focus:outline-none focus:border-[#E1306C] transition-all resize-none"
                    rows={4}
                    placeholder={importPlace ? "Paste Location Page HTML source code here or console JSON" : "Paste your Instagram 'Place Data' or console JSON here"}
                    value={pasteData}
                    onChange={e => {
                      const val = e.target.value
                      setPasteData(val)
                      setModalError('')
                      if (val.trim()) {
                        try {
                          const parsed = JSON.parse(val)
                          if (parsed) {
                            setTimeout(() => {
                              try {
                                const { places: p, accounts: a } = parseAnyJSON(val)
                                if (p.length > 0 || a.length > 0) {
                                  addPlaces(p)
                                  addAccounts(a)
                                  setPasteData('')
                                  setModalError('')
                                  if (importPlace) setImportPlace(null)
                                  else setShowModal(false)
                                }
                              } catch { }
                            }, 100)
                          }
                        } catch { }
                      }
                    }}
                  />
                  {modalError && (
                    <p className="text-xs text-red-400 font-medium">{modalError}</p>
                  )}
                </div>

                <button
                  onClick={handleMapPlaces}
                  className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs rounded-lg transition-colors uppercase tracking-widest text-center"
                >
                  {importPlace ? 'Map Tagged Accounts' : 'Map Your Instagram Places'}
                </button>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-px bg-white/10 flex-grow"></div>
                <span className="text-xs font-bold text-white/30 uppercase tracking-widest">OR</span>
                <div className="h-px bg-white/10 flex-grow"></div>
              </div>

              <div className="border border-purple-500/20 bg-purple-500/[0.03] rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black uppercase text-purple-400 tracking-wider">Option C: Developer Console Script</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-bold">Instant Extract</span>
                </div>
                <p className="text-xs text-white/70 leading-normal">
                  Scroll down the Instagram location or user page to load paginated posts first, then paste this script in your browser Console to instantly copy all loaded places and accounts as a clean JSON to your clipboard.
                </p>
                <div className="flex flex-col gap-2 mt-1">
                  <button
                    onClick={handleCopyConsoleScript}
                    className="w-full py-2 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-bold text-xs uppercase tracking-wider rounded-lg shadow-md transition-all duration-200"
                  >
                    {copiedConsoleScript ? 'Copied Console Script!' : 'Copy Console Script'}
                  </button>
                  <p className="text-[9.5px] text-white/40 leading-normal text-center">
                    Press F12, paste in Console, hit Enter, then press Ctrl+V anywhere on this page.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] px-5 py-3 rounded-xl glass-strong border-pink-500/30 text-white text-xs font-bold shadow-2xl flex items-center gap-2 font-outfit animate-pulse">
          <span className="w-2 h-2 rounded-full bg-pink-500 animate-ping shrink-0"></span>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  )
}
