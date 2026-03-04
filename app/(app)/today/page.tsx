'use client'

import { useAppStore } from '@/store/app'
import { SCHEDULE, ALL_CHECKS, BADGE_COLORS } from '@/lib/schedule'
import { format, differenceInDays, subDays, parseISO } from 'date-fns'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { showToast } from '@/components/Toast'

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return { text: 'Good morning', emoji: '🌅' }
  if (h < 17) return { text: 'Good afternoon', emoji: '☀️' }
  return { text: 'Good evening', emoji: '🌙' }
}

function getUpcomingItem(schedule: typeof SCHEDULE) {
  const now = new Date()
  const mins = now.getHours() * 60 + now.getMinutes()
  return schedule.find(item => {
    const [h, m] = item.time.split(':').map(Number)
    const itemMins = h * 60 + m
    return itemMins > mins
  }) ?? null
}

function minutesUntil(time: string) {
  const now = new Date()
  const [h, m] = time.split(':').map(Number)
  const diff = (h * 60 + m) - (now.getHours() * 60 + now.getMinutes())
  if (diff <= 0) return null
  if (diff < 60) return `${diff}m`
  return `${Math.floor(diff / 60)}h ${diff % 60}m`
}

export default function TodayPage() {
  const { todayChecks, toggleCheck, history, freqMinutesToday, breathSessionsToday } = useAppStore()
  const [greeting, setGreeting] = useState(getGreeting())
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date())
      setGreeting(getGreeting())
    }, 30000)
    return () => clearInterval(id)
  }, [])

  const pct = Math.round((todayChecks.length / ALL_CHECKS.length) * 100)
  const today = format(now, 'yyyy-MM-dd')
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(now, 6 - i)
    const key = format(d, 'yyyy-MM-dd')
    const rec = history[key]
    const isToday = key === today
    const done = rec ? rec.checks.length >= 3 : (isToday && todayChecks.length >= 3)
    return { key, label: format(d, 'EEE').charAt(0), isToday, done }
  })

  // Compute streak
  let streak = todayChecks.length >= 3 ? 1 : 0
  if (todayChecks.length >= 3) {
    for (let i = 1; i < 365; i++) {
      const d = subDays(now, i)
      const key = format(d, 'yyyy-MM-dd')
      const rec = history[key]
      if (rec && rec.checks.length >= 3) streak++
      else break
    }
  }

  const upcoming = getUpcomingItem(SCHEDULE)
  const todayDow = now.getDay()

  function handleCheck(item: typeof SCHEDULE[0]) {
    if (!item.checkId) return
    const wasDone = todayChecks.includes(item.checkId)
    toggleCheck(item.checkId)
    if (!wasDone) showToast(`✓ ${item.label}`)
  }

  const phases: Array<{ key: string; label: string }> = [
    { key: 'morning',   label: '🌅 Morning' },
    { key: 'afternoon', label: '☀️ Afternoon' },
    { key: 'evening',   label: '🌙 Evening' },
    { key: 'night',     label: '🌑 Night' },
  ]

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 animate-fade-in">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">
          {greeting.text}, Amrish {greeting.emoji}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {format(now, 'EEEE, d MMMM yyyy')} · IST
        </p>
      </div>

      {/* Upcoming alert */}
      {upcoming && (
        <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
          <span className="text-2xl">{upcoming.icon}</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-emerald-300">Next up at {upcoming.time}</p>
            <p className="text-xs text-gray-400 truncate">{upcoming.label}</p>
          </div>
          <span className="text-xs text-emerald-400 font-mono tabular-nums shrink-0">
            {minutesUntil(upcoming.time) ?? 'Now'}
          </span>
        </div>
      )}

      {/* Progress */}
      <div className="bg-[#0f0f1a] border border-white/[0.07] rounded-xl p-4">
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm font-medium">Today's Progress</span>
          <span className="text-emerald-400 font-bold text-sm tabular-nums">{pct}%</span>
        </div>
        <div className="h-2 bg-white/[0.05] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-700"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-2">{todayChecks.length} / {ALL_CHECKS.length} practices done</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { icon: '🔥', label: 'Streak', val: streak, sub: 'days' },
          { icon: '💨', label: 'Breathwork', val: breathSessionsToday, sub: 'sessions' },
          { icon: '🎵', label: 'Frequency', val: freqMinutesToday, sub: 'min' },
          { icon: '✅', label: 'Checks', val: todayChecks.length, sub: `of ${ALL_CHECKS.length}` },
        ].map(stat => (
          <div key={stat.label} className="bg-[#0f0f1a] border border-white/[0.07] rounded-xl p-3 text-center">
            <div className="text-xl">{stat.icon}</div>
            <div className="text-lg font-bold tabular-nums mt-1">{stat.val}</div>
            <div className="text-[10px] text-gray-500 mt-0.5">{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* Schedule by phase */}
      {phases.map(phase => {
        const items = SCHEDULE.filter(s => {
          if (s.phase !== phase.key) return false
          if (s.daysOfWeek && !s.daysOfWeek.includes(todayDow)) return false
          return true
        })
        if (items.length === 0) return null
        return (
          <div key={phase.key}>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">
              {phase.label}
            </h2>
            <div className="space-y-2">
              {items.map(item => {
                const done = item.checkId ? todayChecks.includes(item.checkId) : false
                const eta = minutesUntil(item.time)
                const isNow = !eta && item.checkId && !done
                const content = (
                  <div
                    key={item.time + item.label}
                    onClick={() => handleCheck(item)}
                    className={`
                      flex items-start gap-3 p-4 rounded-xl border cursor-pointer
                      transition-all duration-200 group
                      ${done
                        ? 'bg-emerald-500/[0.06] border-emerald-500/20'
                        : isNow
                          ? 'bg-amber-500/[0.06] border-amber-500/20 ring-1 ring-amber-500/20'
                          : 'bg-[#0f0f1a] border-white/[0.07] hover:border-white/[0.15]'}
                    `}
                  >
                    {/* Checkbox */}
                    {item.checkId ? (
                      <div className={`
                        mt-0.5 w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center text-[10px]
                        transition-all duration-200
                        ${done ? 'bg-emerald-500 border-emerald-500 text-black' : 'border-white/20 group-hover:border-white/40'}
                      `}>
                        {done && '✓'}
                      </div>
                    ) : (
                      <div className="mt-0.5 w-5 h-5 flex-shrink-0" />
                    )}

                    {/* Icon */}
                    <span className="text-xl flex-shrink-0 mt-0.5">{item.icon}</span>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-xs font-mono tabular-nums text-gray-500`}>{item.time}</span>
                        <span className={`text-sm font-medium ${done ? 'line-through text-gray-500' : ''}`}>
                          {item.label}
                        </span>
                        <span className="text-xs text-gray-600">{item.duration}</span>
                        {item.badge && (
                          <span className={`text-[10px] px-2 py-0.5 rounded-full ${BADGE_COLORS[item.badgeColor ?? 'green']}`}>
                            {item.badge}
                          </span>
                        )}
                        {isNow && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 animate-pulse">
                            NOW
                          </span>
                        )}
                      </div>
                      <p className={`text-xs mt-1 leading-relaxed ${done ? 'text-gray-600' : 'text-gray-500'}`}>
                        {item.subtitle}
                      </p>
                    </div>

                    {/* ETA */}
                    {eta && !done && (
                      <span className="text-xs text-gray-600 font-mono tabular-nums shrink-0 mt-0.5">
                        {eta}
                      </span>
                    )}
                  </div>
                )

                return item.link && !done ? (
                  <Link href={item.link} key={item.time + item.label} className="block">
                    {content}
                  </Link>
                ) : (
                  <div key={item.time + item.label}>{content}</div>
                )
              })}
            </div>
          </div>
        )
      })}

      {/* 7-day streak */}
      <div className="bg-[#0f0f1a] border border-white/[0.07] rounded-xl p-4">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">🔥 7-Day Streak</h2>
        <div className="flex gap-2 justify-between">
          {weekDays.map(d => (
            <div key={d.key} className="flex flex-col items-center gap-1.5">
              <div className={`
                w-9 h-9 rounded-lg flex items-center justify-center text-xs font-medium
                ${d.done ? 'bg-emerald-500/25 text-emerald-400' : 'bg-white/[0.04] text-gray-600'}
                ${d.isToday ? 'ring-2 ring-emerald-500/50' : ''}
              `}>
                {d.done ? '✓' : '—'}
              </div>
              <span className="text-[10px] text-gray-600">{d.label}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}
