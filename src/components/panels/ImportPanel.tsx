import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, CheckCircle, AlertCircle, MapPin, Users, X, Pin, Map, Search, User } from 'lucide-react'
import { useMapStore } from '../../store/useMapStore'
import { parseAnyJSON } from '../../lib/parser'

export default function ImportPanel() {
  const { addPlaces, addAccounts } = useMapStore()
  const [text, setText] = useState('')
  const [result, setResult] = useState<{ places: number; accounts: number } | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleParse = () => {
    if (!text.trim()) { setError('Paste some JSON first'); return }
    setLoading(true)
    setError('')
    setResult(null)
    setTimeout(() => {
      try {
        const { places, accounts } = parseAnyJSON(text)
        if (places.length === 0 && accounts.length === 0) {
          setError('No recognizable Instagram data found. Make sure to paste the raw JSON from an Instagram endpoint.')
          setLoading(false)
          return
        }
        addPlaces(places)
        addAccounts(accounts)
        setResult({ places: places.length, accounts: accounts.length })
        setText('')
      } catch {
        setError('Failed to parse JSON. Make sure it is valid.')
      }
      setLoading(false)
    }, 200)
  }

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setText(String(ev.target?.result || ''))
    reader.readAsText(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setText(String(ev.target?.result || ''))
    reader.readAsText(file)
  }

  return (
    <div className="p-4 flex flex-col gap-4">
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold text-white/40 uppercase tracking-wider">Paste Instagram JSON</label>
          <button onClick={() => fileRef.current?.click()} className="text-[10px] text-pink-400 hover:text-pink-300 font-semibold flex items-center gap-1">
            <Upload className="w-3 h-3" /> Upload file
          </button>
          <input ref={fileRef} type="file" accept=".json,.txt" className="hidden" onChange={handleFile} />
        </div>
        <div
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
          className="relative"
        >
          <textarea
            className="input-glass w-full resize-none text-[11px] font-mono leading-relaxed"
            rows={8}
            placeholder={`Paste JSON here from any Instagram endpoint:\n\n• location_search/?latitude=...&longitude=...\n• /explore/locations/{id}/?__a=1\n• /web/search/topsearch/?context=place...\n\nDrop a .json file or paste directly.`}
            value={text}
            onChange={e => { setText(e.target.value); setError(''); setResult(null) }}
          />
          {text && (
            <button onClick={() => setText('')} className="absolute top-2 right-2 text-white/20 hover:text-white/60">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex items-center justify-between mt-1">
          <span className="text-[10px] text-white/25">{text.length > 0 ? `${text.length.toLocaleString()} chars` : 'Supports location_search, explore/locations, topsearch'}</span>
        </div>
      </div>

      <button
        onClick={handleParse}
        disabled={loading || !text.trim()}
        className="btn-primary flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {loading ? (
          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <MapPin className="w-4 h-4" />
        )}
        {loading ? 'Parsing...' : 'Parse & Plot on Map'}
      </button>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-xl p-3 flex flex-col gap-2"
            style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}
          >
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-xs font-bold text-emerald-400">Successfully imported!</span>
            </div>
            <div className="flex gap-4 ml-6">
              <div className="flex items-center gap-1.5 text-xs text-white/70">
                <MapPin className="w-3.5 h-3.5 text-pink-400" />
                <span>{result.places} place{result.places !== 1 ? 's' : ''}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-white/70">
                <Users className="w-3.5 h-3.5 text-blue-400" />
                <span>{result.accounts} account{result.accounts !== 1 ? 's' : ''}</span>
              </div>
            </div>
          </motion.div>
        )}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-xl p-3 flex items-start gap-2"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}
          >
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span className="text-xs text-red-300">{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="glass rounded-xl p-3">
        <p className="text-[11px] font-bold text-white/50 mb-2 flex items-center gap-1.5">
          <Pin className="w-3.5 h-3.5 text-pink-400" />
          <span>What gets parsed</span>
        </p>
        <div className="space-y-1.5">
          {[
            { icon: <Map className="w-3 h-3 text-white/40" />, label: 'location_search', desc: 'Place IDs, names, coordinates, media count' },
            { icon: <MapPin className="w-3 h-3 text-white/40" />, label: 'explore/locations', desc: 'Place details + all post owners (username, public/private)' },
            { icon: <Search className="w-3 h-3 text-white/40" />, label: 'topsearch', desc: 'Place names, slugs, locations' },
            { icon: <User className="w-3 h-3 text-white/40" />, label: 'Profile JSON', desc: 'Account details, follower count, bio' },
          ].map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 shrink-0 w-36">
                {item.icon}
                <span className="text-[10px] font-bold text-white/40">{item.label}</span>
              </div>
              <span className="text-[10px] text-white/25">{item.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
