import { create } from 'zustand'

interface UIState {
  sidebarOpen: boolean
  filterPanelOpen: boolean
  columnManagerOpen: boolean
  aiPanelOpen: boolean
  aiPanelSetupId: number | null
  toggleSidebar: () => void
  setFilterPanel: (open: boolean) => void
  setColumnManager: (open: boolean) => void
  openAIPanel: (setupId: number) => void
  closeAIPanel: () => void
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  filterPanelOpen: false,
  columnManagerOpen: false,
  aiPanelOpen: false,
  aiPanelSetupId: null,

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setFilterPanel: (open) => set({ filterPanelOpen: open }),
  setColumnManager: (open) => set({ columnManagerOpen: open }),
  openAIPanel: (setupId) => set({ aiPanelOpen: true, aiPanelSetupId: setupId }),
  closeAIPanel: () => set({ aiPanelOpen: false, aiPanelSetupId: null }),
}))
