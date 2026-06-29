import { motion } from 'framer-motion'
import { Map, Upload, Github, Globe } from 'lucide-react'
import { useMapStore } from '../../store/useMapStore'
import Aurora from '../ui/Aurora'
import DotGrid from '../ui/DotGrid'

interface HeroSectionProps {
  onStartMapping: () => void
}

export default function HeroSection({ onStartMapping }: HeroSectionProps) {
  const { setShowImport } = useMapStore()

  return (
    <div className="relative min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4 overflow-hidden z-10">
      <div className="absolute inset-0 z-0 opacity-25 pointer-events-none">
        <Aurora colorStops={['#833ab4', '#fd1d1d', '#fcaf45']} amplitude={1.0} blend={0.6} />
      </div>
      <div className="absolute inset-0 z-1 pointer-events-none opacity-45">
        <DotGrid
          dotSize={6}
          gap={16}
          baseColor="rgba(255, 255, 255, 0.08)"
          activeColor="#E1306C"
          proximity={100}
          shockRadius={180}
          shockStrength={6}
          resistance={600}
          returnDuration={1.2}
        />
      </div>

      <div className="max-w-4xl w-full text-center relative z-10 flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full glass border-white/10 mb-6"
        >
          <span className="w-2 h-2 rounded-full bg-pink-500 animate-ping" />
          <span className="text-[10px] font-black tracking-widest uppercase text-white/70">Instagram Location Intelligence</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-7xl font-black tracking-tight text-white mb-6 leading-none"
        >
          Discover Instagram's <br />
          <span className="text-ig-orange">Hidden Geography</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-sm sm:text-lg text-white/50 max-w-xl mb-10 leading-relaxed font-medium"
        >
          Visualize, analyze and export Instagram location intelligence using OpenStreetMap. Completely client-side, secure, and powered by your own manual data imports.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-wrap gap-4 justify-center"
        >
          <button onClick={onStartMapping} className="btn-primary flex items-center gap-2">
            <Map className="w-4 h-4" />
            <span>Start Mapping</span>
          </button>
          <button
            onClick={() => {
              onStartMapping()
              setShowImport(true)
            }}
            className="btn-glass flex items-center gap-2"
          >
            <Upload className="w-4 h-4 text-white/60" />
            <span>Import Place Data</span>
          </button>
          <a
            href="https://github.com/tech-anupam"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-glass flex items-center gap-2"
          >
            <Github className="w-4 h-4 text-white/60" />
            <span>GitHub</span>
          </a>
        </motion.div>
      </div>
    </div>
  )
}
