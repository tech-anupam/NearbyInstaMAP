import HeroSection from '../components/hero/HeroSection'
import { useMapStore } from '../store/useMapStore'

export default function LandingPage() {
  const { setPage } = useMapStore()
  return (
    <div className="flex-1 flex flex-col">
      <HeroSection onStartMapping={() => setPage('dashboard')} />
    </div>
  )
}
