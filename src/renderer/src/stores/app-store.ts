import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AppState {
  // Active server selection
  activeServerId: string | null
  setActiveServer: (serverId: string | null) => void

  // Active domain selection
  activeDomain: string | null
  setActiveDomain: (domain: string | null) => void

  // Sidebar state
  sidebarOpen: boolean
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      activeServerId: null,
      setActiveServer: (serverId) =>
        set({
          activeServerId: serverId,
          activeDomain: null // Reset domain when server changes
        }),

      activeDomain: null,
      setActiveDomain: (domain) => set({ activeDomain: domain }),

      sidebarOpen: true,
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open })
    }),
    {
      name: 'malto-ui-state',
      partialize: (state) => ({
        activeServerId: state.activeServerId,
        sidebarOpen: state.sidebarOpen
      })
    }
  )
)
