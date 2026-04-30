import { create } from 'zustand'
import type { LiveAlert } from '@/lib/strat/types'

interface AlertState {
  alerts: LiveAlert[]
  unreadCount: number
  isConnected: boolean
  addAlert: (alert: LiveAlert) => void
  markRead: (id: number) => void
  markAllRead: () => void
  clearAll: () => void
  setConnected: (v: boolean) => void
}

const MAX_ALERTS = 200

export const useAlertStore = create<AlertState>((set) => ({
  alerts: [],
  unreadCount: 0,
  isConnected: false,

  addAlert: (alert) =>
    set((s) => ({
      alerts: [alert, ...s.alerts].slice(0, MAX_ALERTS),
      unreadCount: s.unreadCount + 1,
    })),

  markRead: (id) =>
    set((s) => ({
      alerts: s.alerts.map((a) => (a.id === id ? { ...a } : a)),
      unreadCount: Math.max(0, s.unreadCount - 1),
    })),

  markAllRead: () => set({ unreadCount: 0 }),

  clearAll: () => set({ alerts: [], unreadCount: 0 }),

  setConnected: (v) => set({ isConnected: v }),
}))
