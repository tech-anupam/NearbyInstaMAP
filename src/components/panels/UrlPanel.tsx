import { useState } from 'react'
import { Copy, ExternalLink, CheckCircle, Target, ClipboardList } from 'lucide-react'
import { useMapStore } from '../../store/useMapStore'
import { buildLocationSearchEndpoints } from '../../lib/urlBuilder'
import type { GeneratedEndpoint } from '../../types/instagram'

function EndpointRow({ ep }: { ep: GeneratedEndpoint }) {
  const [copied, setCopied] = useState(false)

  const copy = () => {
    navigator.clipboard.writeText(ep.url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const categoryColor = ep.category === 'search' ? 'text-pink-400 bg-pink-400/10 border-pink-400/20'
    : ep.category === 'place' ? 'text-purple-400 bg-purple-400/10 border-purple-400/20'
    : 'text-blue-400 bg-blue-400/10 border-blue-400/20'

  return (
    <div className="glass rounded-xl p-3 flex flex-col gap-2 group">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded border ${categoryColor}`}>
              {ep.category}
            </span>
            <span className="text-xs font-semibold text-white/80 truncate">{ep.label}</span>
          </div>
          <div className="text-[10px] font-mono text-white/30 truncate">{ep.url}</div>
          {ep.hint && <div className="text-[10px] text-white/25 mt-0.5 italic">{ep.hint}</div>}
        </div>
        <div className="flex gap-1 shrink-0">
          <button onClick={copy} className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors" title="Copy URL">
            {copied ? <CheckCircle className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 text-white/40" />}
          </button>
          <a href={ep.url} target="_blank" rel="noopener noreferrer" className="w-7 h-7 rounded-lg bg-white/5 hover:bg-pink-500/20 flex items-center justify-center transition-colors" title="Open in new tab">
            <ExternalLink className="w-3.5 h-3.5 text-white/40 group-hover:text-pink-400 transition-colors" />
          </a>
        </div>
      </div>
    </div>
  )
}

export default function UrlPanel() {
  const { searchQuery } = useMapStore()

  if (!searchQuery) {
    return (
      <div className="p-6 flex flex-col items-center justify-center gap-3 text-center">
        <Target className="w-10 h-10 text-white/40" />
        <p className="text-sm font-semibold text-white/60">No query generated yet</p>
        <p className="text-xs text-white/30">Enter coordinates above and click Generate Endpoints</p>
      </div>
    )
  }

  const searchEps = buildLocationSearchEndpoints(searchQuery.lat, searchQuery.lng)

  return (
    <div className="p-4 flex flex-col gap-3 overflow-y-auto">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-black text-white/60 uppercase tracking-wider">Search Endpoints</p>
          <p className="text-[10px] text-white/30 mt-0.5">{searchQuery.lat.toFixed(5)}, {searchQuery.lng.toFixed(5)}</p>
        </div>
        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-pink-500/10 text-pink-400 border border-pink-500/20">
          {searchEps.length} URLs
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {searchEps.map((ep, i) => <EndpointRow key={i} ep={ep} />)}
      </div>

      <div className="glass rounded-xl p-3 mt-2">
        <p className="text-[11px] font-bold text-white/60 mb-1 flex items-center gap-1.5">
          <ClipboardList className="w-3.5 h-3.5 text-pink-400" />
          <span>How to use</span>
        </p>
        <ol className="text-[10px] text-white/35 space-y-1 list-decimal list-inside">
          <li>Log into Instagram in your browser</li>
          <li>Open each URL above in a new tab</li>
          <li>Copy the JSON response (Ctrl+A, Ctrl+C)</li>
          <li>Come back and paste it in the Import tab</li>
          <li>Places & accounts will appear on the map!</li>
        </ol>
      </div>
    </div>
  )
}
