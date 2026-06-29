import { Github, Globe } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="glass-strong border-t border-white/[0.06] py-4 px-6 hidden sm:flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40 z-10 relative">
      <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
        <span>Built with React + OpenStreetMap Libre GL ADVANCED + TailwindCSS</span>
        <span className="hidden sm:inline">•</span>
        <span className="flex items-center gap-1">
          Made with ❤️ by <a href="https://instagram.com/tech.anupam" target="_blank" rel="noopener noreferrer" className="text-pink-400 hover:underline">Anupam (@tech.anupam)</a>
        </span>
      </div>
      <div className="flex items-center gap-4">
        <a href="https://github.com/tech-anupam" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors flex items-center gap-1">
          <Github className="w-3.5 h-3.5" />
          <span>@tech-anupam</span>
        </a>
        <a href="https://anupambuilds.store" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors flex items-center gap-1">
          <Globe className="w-3.5 h-3.5" />
          <span>anupambuilds.store</span>
        </a>
      </div>
    </footer>
  )
}
