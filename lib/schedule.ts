import type { CheckId } from '@/store/app'

export interface ScheduleItem {
  time: string        // HH:MM IST
  label: string
  subtitle: string
  checkId: CheckId | null
  duration: string
  phase: 'morning' | 'afternoon' | 'evening' | 'night'
  link?: string       // nav target
  badge?: string
  badgeColor?: string
  icon: string
  daysOfWeek?: number[] // 0=Sun, 1=Mon... undefined = every day
}

export const SCHEDULE: ScheduleItem[] = [
  {
    time: '06:30', label: 'Wake + Morning Sunlight', duration: '10 min',
    subtitle: 'Eyes directly to sky within 30 min of waking. Sets circadian clock. Retinal-pineal tract activation.',
    checkId: 'sunlight', phase: 'morning', icon: '☀️', badge: 'Foundation', badgeColor: 'green',
  },
  {
    time: '06:45', label: '4-7-8 Breathing', duration: '5 min',
    subtitle: 'Before phone. 4 cycles. Parasympathetic activation within 90 sec. Shifts beta → alpha/theta.',
    checkId: 'breathing', phase: 'morning', icon: '🌬', link: '/breathwork', badge: 'Foundation', badgeColor: 'green',
  },
  {
    time: '07:00', label: 'Theta Meditation', duration: '20 min',
    subtitle: '6 Hz binaural (headphones) + body scan + visualization. The subconscious programming window.',
    checkId: 'meditation', phase: 'morning', icon: '🧘', link: '/practices', badge: 'Core', badgeColor: 'purple',
  },
  {
    time: '07:20', label: 'Manifestation Protocol', duration: '10 min',
    subtitle: '5-step: theta → heart coherence → vivid visualization → release → aligned action.',
    checkId: 'manifestation', phase: 'morning', icon: '✨', link: '/practices', badge: 'Core', badgeColor: 'purple',
  },
  {
    time: '12:00', label: 'Midday Grounding', duration: '15–30 min',
    subtitle: 'Barefoot on earth. Schumann 7.83 Hz re-sync. Chevalier 2012: reduces cortisol + inflammatory markers.',
    checkId: 'grounding', phase: 'afternoon', icon: '🌿', badge: 'Foundation', badgeColor: 'green',
  },
  {
    time: '14:00', label: 'Solfeggio Background', duration: 'Passive',
    subtitle: '528 Hz or 741 Hz while working/studying. No headphones needed. Passive entrainment.',
    checkId: 'solfeggio', phase: 'afternoon', icon: '🎵', link: '/frequencies', badge: 'Stack', badgeColor: 'teal',
  },
  {
    time: '17:00', label: 'Wim Hof Protocol', duration: '20–30 min',
    subtitle: '3–4 rounds. PNAS 2014: voluntary ANS control confirmed. 83% zero symptoms on E. coli challenge.',
    checkId: 'wimhof', phase: 'afternoon', icon: '💨', link: '/breathwork',
    badge: '3×/week', badgeColor: 'gold', daysOfWeek: [1, 3, 5], // Mon, Wed, Fri
  },
  {
    time: '17:30', label: 'Trataka — Candle Gazing', duration: '10–15 min',
    subtitle: 'Fixed gaze on flame. Most direct third eye/pineal stimulation available without substances.',
    checkId: 'trataka', phase: 'afternoon', icon: '🕯', link: '/practices',
    badge: '3×/week', badgeColor: 'gold', daysOfWeek: [1, 3, 5],
  },
  {
    time: '21:00', label: 'Wind Down — 963 Hz', duration: '30 min',
    subtitle: 'Crown/unity frequency. Dim lights. No decisions. Begin transition to sleep state.',
    checkId: null, phase: 'evening', icon: '🌙', link: '/frequencies',
  },
  {
    time: '21:30', label: 'No Screens (hard stop)', duration: 'Until sleep',
    subtitle: 'Blue light suppresses melatonin 50%. This single change equals an entire supplement stack.',
    checkId: 'no_screens', phase: 'evening', icon: '📵', badge: 'Foundation', badgeColor: 'green',
  },
  {
    time: '21:45', label: 'Journal Entry', duration: '5–10 min',
    subtitle: 'Date, practice, duration, observations. 90 days builds a feedback loop you cannot ignore.',
    checkId: 'journal_done', phase: 'evening', icon: '📓', link: '/journal', badge: 'Integration', badgeColor: 'blue',
  },
  {
    time: '22:00', label: 'Sleep — Complete Darkness', duration: 'Target: 22:00',
    subtitle: 'Pineal peaks 10pm–2am. Blackout curtains or sleep mask. Bedroom 18–20°C. 7–9 hours.',
    checkId: 'darkness', phase: 'night', icon: '🌑', badge: 'Foundation', badgeColor: 'green',
  },
]

export const ALL_CHECKS: CheckId[] = SCHEDULE
  .map(s => s.checkId)
  .filter(Boolean) as CheckId[]

export const BADGE_COLORS: Record<string, string> = {
  green:  'bg-emerald-500/15 text-emerald-400',
  purple: 'bg-purple-500/15 text-purple-400',
  gold:   'bg-amber-500/15 text-amber-400',
  teal:   'bg-cyan-500/15 text-cyan-400',
  blue:   'bg-blue-500/15 text-blue-400',
  red:    'bg-red-500/15 text-red-400',
}
