'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { format } from 'date-fns'

export type CheckId =
  | 'sunlight' | 'breathing' | 'meditation' | 'manifestation'
  | 'grounding' | 'solfeggio' | 'wimhof' | 'trataka'
  | 'no_screens' | 'darkness' | 'journal_done'

export interface JournalEntry {
  id: string
  date: string // ISO
  text: string
  tags: string[]
  mood: number // 1-5
}

export interface DayRecord {
  date: string // YYYY-MM-DD
  checks: CheckId[]
  freqMinutes: number
  breathSessions: number
}

interface AppState {
  // Checklist
  todayChecks: CheckId[]
  toggleCheck: (id: CheckId) => void

  // Day history (for streak)
  history: Record<string, DayRecord>
  saveDayRecord: () => void

  // Stats
  freqMinutesToday: number
  breathSessionsToday: number
  addFreqMinute: () => void
  addBreathSession: () => void

  // Journal
  journal: JournalEntry[]
  addJournalEntry: (entry: Omit<JournalEntry, 'id'>) => void
  deleteJournalEntry: (id: string) => void

  // Schedule customisation
  wakeTime: string  // HH:MM
  setWakeTime: (t: string) => void

  // Onboarded
  onboarded: boolean
  setOnboarded: (v: boolean) => void
}

const todayKey = () => format(new Date(), 'yyyy-MM-dd')

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      todayChecks: [],
      toggleCheck: (id) => {
        const checks = get().todayChecks
        const next = checks.includes(id)
          ? checks.filter(c => c !== id)
          : [...checks, id]
        set({ todayChecks: next })
        // auto-save day record
        setTimeout(() => get().saveDayRecord(), 0)
      },

      history: {},
      saveDayRecord: () => {
        const key = todayKey()
        const { todayChecks, freqMinutesToday, breathSessionsToday, history } = get()
        set({
          history: {
            ...history,
            [key]: {
              date: key,
              checks: todayChecks,
              freqMinutes: freqMinutesToday,
              breathSessions: breathSessionsToday,
            }
          }
        })
      },

      freqMinutesToday: 0,
      breathSessionsToday: 0,
      addFreqMinute: () => {
        set(s => ({ freqMinutesToday: s.freqMinutesToday + 1 }))
        get().saveDayRecord()
      },
      addBreathSession: () => {
        set(s => ({ breathSessionsToday: s.breathSessionsToday + 1 }))
        get().saveDayRecord()
      },

      journal: [],
      addJournalEntry: (entry) => {
        set(s => ({
          journal: [{ ...entry, id: Date.now().toString() }, ...s.journal]
        }))
      },
      deleteJournalEntry: (id) => {
        set(s => ({ journal: s.journal.filter(e => e.id !== id) }))
      },

      wakeTime: '06:30',
      setWakeTime: (t) => set({ wakeTime: t }),

      onboarded: false,
      setOnboarded: (v) => set({ onboarded: v }),
    }),
    {
      name: 'consciousness-os',
      // Reset daily stats if it's a new day
      onRehydrateStorage: () => (state) => {
        if (!state) return
        const stored = (state as any)._lastDay
        const today = todayKey()
        if (stored !== today) {
          state.todayChecks = []
          state.freqMinutesToday = 0
          state.breathSessionsToday = 0
        }
      },
    }
  )
)
