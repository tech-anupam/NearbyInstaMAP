import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import LandingPage from './pages/LandingPage'
import DashboardPage from './pages/DashboardPage'
import ParticleBackground from './components/ui/ParticleBackground'
import { useMapStore } from './store/useMapStore'

export default function App() {
  const { page, setPage } = useMapStore()

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash
      if (hash === '#/dashboard') {
        setPage('dashboard')
      } else {
        setPage('landing')
      }
    }
    window.addEventListener('hashchange', handleHashChange)
    handleHashChange()
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [setPage])

  useEffect(() => {
    if (page === 'dashboard') {
      if (window.location.hash !== '#/dashboard') {
        window.location.hash = '#/dashboard'
      }
    } else {
      if (window.location.hash !== '#/' && window.location.hash !== '') {
        window.location.hash = '#/'
      }
    }
  }, [page])

  return (
    <div className="relative min-h-screen bg-black text-white flex flex-col font-sans select-none overflow-hidden">
      <ParticleBackground />
      <Navbar />
      <main className="flex-1 flex flex-col relative">
        <AnimatePresence mode="wait">
          {page === 'landing' ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex-grow flex flex-col"
            >
              <LandingPage />
            </motion.div>
          ) : (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex-grow flex flex-col"
            >
              <DashboardPage />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  )
}
