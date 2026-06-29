import { Instagram, ArrowLeft, ArrowRight } from 'lucide-react'
import { useMapStore } from '../../store/useMapStore'

export default function Navbar() {
  const { page, setPage } = useMapStore()

  return (
    <nav className="glass-strong border-b border-white/[0.06] px-6 h-14 flex items-center justify-between z-50 relative">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl ig-gradient flex items-center justify-center shadow-lg">
            <Instagram className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-black text-xl tracking-tight ig-gradient-text">InstaMap</span>
            <span className="text-white/30 text-xs block leading-none">OSINT</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {page === 'dashboard' ? (
          <button
            onClick={() => setPage('landing')}
            className="btn-glass flex items-center gap-1.5 text-sm py-2 px-4 rounded-xl"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
        ) : (
          <button
            onClick={() => setPage('dashboard')}
            className="btn-glass flex items-center gap-1.5 text-sm py-2 px-4 rounded-xl border-pink-500/20 text-pink-400"
          >
            <span>Open Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </nav>
  )
}
