import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { IGPlace, IGAccount, SearchQuery } from '../types/instagram'

interface MapStore {
  places: IGPlace[]
  accounts: IGAccount[]
  selectedPlace: IGPlace | null
  selectedAccount: IGAccount | null
  searchQuery: SearchQuery | null
  history: SearchQuery[]
  mapCenter: [number, number]
  mapZoom: number
  activeTab: 'places' | 'accounts' | 'analytics'
  showImport: boolean
  showUrlPanel: boolean
  page: 'landing' | 'dashboard'
  importPlace: IGPlace | null
  scanCoords: { lat: number; lng: number }
  showPlacesLayer: boolean
  showAccountsLayer: boolean
  flyToCoords: { lat: number; lng: number; zoom?: number } | null
  setPlaces: (p: IGPlace[]) => void
  addPlaces: (p: IGPlace[]) => void
  setAccounts: (a: IGAccount[]) => void
  addAccounts: (a: IGAccount[]) => void
  setSelectedPlace: (p: IGPlace | null) => void
  setSelectedAccount: (a: IGAccount | null) => void
  setSearchQuery: (q: SearchQuery) => void
  setMapCenter: (c: [number, number]) => void
  setMapZoom: (z: number) => void
  setActiveTab: (t: 'places' | 'accounts' | 'analytics') => void
  setShowImport: (v: boolean) => void
  setShowUrlPanel: (v: boolean) => void
  setPage: (p: 'landing' | 'dashboard') => void
  setImportPlace: (p: IGPlace | null) => void
  setScanCoords: (c: { lat: number; lng: number }) => void
  setShowPlacesLayer: (v: boolean) => void
  setShowAccountsLayer: (v: boolean) => void
  setFlyToCoords: (c: { lat: number; lng: number; zoom?: number } | null) => void
  clearAll: () => void
}

export const useMapStore = create<MapStore>()(
  persist(
    (set) => ({
      places: [],
      accounts: [],
      selectedPlace: null,
      selectedAccount: null,
      searchQuery: null,
      history: [],
      mapCenter: [77.209, 28.6139],
      mapZoom: 12,
      activeTab: 'places',
      showImport: false,
      showUrlPanel: false,
      page: 'landing',
      importPlace: null,
      scanCoords: { lat: 28.6139, lng: 77.209 },
      showPlacesLayer: true,
      showAccountsLayer: true,
      flyToCoords: null,
      setPlaces: (places) => set({ places }),
      addPlaces: (p) => set((s) => {
        const existing = new Set(s.places.map(pl => pl.id))
        return { places: [...s.places, ...p.filter(pl => !existing.has(pl.id))] }
      }),
      setAccounts: (accounts) => set({ accounts }),
      addAccounts: (a) => set((s) => {
        const existing = new Set(s.accounts.map(ac => ac.username))
        return { accounts: [...s.accounts, ...a.filter(ac => !existing.has(ac.username))] }
      }),
      setSelectedPlace: (selectedPlace) => set({ selectedPlace }),
      setSelectedAccount: (selectedAccount) => set({ selectedAccount }),
      setSearchQuery: (q) => set((s) => ({ searchQuery: q, history: [q, ...s.history].slice(0, 20) })),
      setMapCenter: (mapCenter) => set({ mapCenter }),
      setMapZoom: (mapZoom) => set({ mapZoom }),
      setActiveTab: (activeTab) => set({ activeTab }),
      setShowImport: (showImport) => set({ showImport }),
      setShowUrlPanel: (showUrlPanel) => set({ showUrlPanel }),
      setPage: (page) => set({ page }),
      setImportPlace: (importPlace) => set({ importPlace }),
      setScanCoords: (scanCoords) => set({ scanCoords }),
      setShowPlacesLayer: (showPlacesLayer) => set({ showPlacesLayer }),
      setShowAccountsLayer: (showAccountsLayer) => set({ showAccountsLayer }),
      setFlyToCoords: (flyToCoords) => set({ flyToCoords }),
      clearAll: () => set({ places: [], accounts: [], selectedPlace: null, selectedAccount: null }),
    }),
    {
      name: 'instamap-storage',
      partialize: (state) => ({
        places: state.places,
        accounts: state.accounts,
        history: state.history,
        scanCoords: state.scanCoords,
        mapCenter: state.mapCenter,
        mapZoom: state.mapZoom,
      }),
    }
  )
)
