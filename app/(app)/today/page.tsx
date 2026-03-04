'use client'

import { useAppStore } from '@/store/app'
import { SCHEDULE, ALL_CHECKS } from '@/lib/schedule'
import { format, subDays } from 'date-fns'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { showToast } from '@/components/Toast'

const S: Record<string, React.CSSProperties> = {
  page:        { maxWidth: '640px', margin: '0 auto', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '20px' },
  card:        { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '16px' },
  sectionHead: { fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' },
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return { text: 'Good morning', emoji: '🌅' }
  if (h < 17) return { text: 'Good afternoon', emoji: '☀️' }
  return { text: 'Good evening', emoji: '🌙' }
}

function minutesUntil(time: string) {
  const now = new Date()
  const [h, m] = time.split(':').map(Number)
  const diff = (h * 60 + m) - (now.getHours() * 60 + now.getMinutes())
  if (diff <= 0) return null
  if (diff < 60) return `${diff}m`
  return `${Math.floor(diff / 60)}h ${diff % 60}m`
}

function getUpcoming() {
  const now = new Date()
  const mins = now.getHours() * 60 + now.getMinutes()
  return SCHEDULE.find(item => {
    const [h, m] = item.time.split(':').map(Number)
    return (h * 60 + m) > mins
  }) ?? null
}

export default function TodayPage() {
  const { todayChecks, toggleCheck, history, freqMinutesToday, breathSessionsToday } = useAppStore()
  const [mounted, setMounted] = useState(false)
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    setMounted(true)
    const id = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(id)
  }, [])

  const greeting = getGreeting()
  const pct = mounted ? Math.round((todayChecks.length / ALL_CHECKS.length) * 100) : 0
  const today = format(now, 'yyyy-MM-dd')
  const todayDow = now.getDay()

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(now, 6 - i)
    const key = format(d, 'yyyy-MM-dd')
    const rec = history[key]
    const isToday = key === today
    const done = rec ? rec.checks.length >= 3 : (isToday && mounted && todayChecks.length >= 3)
    return { key, label: format(d, 'EEE').charAt(0), isToday, done }
  })

  let streak = mounted && todayChecks.length >= 3 ? 1 : 0
  if (mounted && todayChecks.length >= 3) {
    for (let i = 1; i < 365; i++) {
      const d = subDays(now, i)
      const rec = history[format(d, 'yyyy-MM-dd')]
      if (rec && rec.checks.length >= 3) streak++; else break
    }
  }

  const upcoming = mounted ? getUpcoming() : null
  const phases = ['morning', 'afternoon', 'evening', 'night'] as const
  const phaseLabel: Record<string, string> = {
    morning: '🌅 Morning', afternoon: '☀️ Afternoon', evening: '🌙 Evening', night: '🌑 Night'
  }

  function handleCheck(item: typeof SCHEDULE[0]) {
    if (!item.checkId) return
    const wasDone = todayChecks.includes(item.checkId)
    toggleCheck(item.checkId)
    if (!wasDone) showToast(`✓ ${item.label}`)
  }

  return (
    <div style={S.page}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>
          {greeting.text}, Amrish {greeting.emoji}
        </h1>
        <p style={{ color: '#6b7280', fontSize: '14px' }}>
          {format(now, 'EEEE, d MMMM yyyy')} · IST
        </p>
      </div>

      {/* Upcoming alert */}
      {upcoming && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '12px',
          background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)',
          borderRadius: '12px', padding: '14px 16px',
        }}>
          <span style={{ fontSize: '22px' }}>{upcoming.icon}</span>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: '13px', fontWeight: 600, color: '#6ee7b7' }}>Next up at {upcoming.time}</p>
            <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>{upcoming.label}</p>
          </div>
          <span style={{ fontSize: '12px', color: '#10b981', fontFamily: 'monospace' }}>
            {minutesUntil(upcoming.time) ?? 'Now'}
          </span>
        </div>
      )}

      {/* Progress */}
      <div style={S.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span style={{ fontSize: '14px', fontWeight: 500 }}>Today's Progress</span>
          <span style={{ color: '#10b981', fontWeight: 700, fontSize: '14px' }}>{pct}%</span>
        </div>
        <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: `${pct}%`,
            background: 'linear-gradient(to right, #10b981, #06b6d4)',
            borderRadius: '99px', transition: 'width 0.7s ease',
          }} />
        </div>
        <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '8px' }}>
          {mounted ? todayChecks.length : 0} / {ALL_CHECKS.length} practices done
        </p>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
        {[
          { icon: '🔥', label: 'Streak',     val: streak,                                  sub: 'days' },
          { icon: '💨', label: 'Breathwork', val: mounted ? breathSessionsToday : 0,       sub: 'sessions' },
          { icon: '🎵', label: 'Frequency',  val: mounted ? freqMinutesToday : 0,          sub: 'min' },
          { icon: '✅', label: 'Checks',     val: mounted ? todayChecks.length : 0,        sub: `of ${ALL_CHECKS.length}` },
        ].map(stat => (
          <div key={stat.label} style={{ ...S.card, textAlign: 'center', padding: '12px 8px' }}>
            <div style={{ fontSize: '20px' }}>{stat.icon}</div>
            <div style={{ fontSize: '22px', fontWeight: 700, margin: '4px 0 2px', fontVariantNumeric: 'tabular-nums' }}>{stat.val}</div>
            <div style={{ fontSize: '10px', color: '#6b7280' }}>{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* Schedule by phase */}
      {phases.map(phase => {
        const items = SCHEDULE.filter(s => {
          if (s.phase !== phase) return false
          if (s.daysOfWeek && !s.daysOfWeek.includes(todayDow)) return false
          return true
        })
        if (!items.length) return null
        return (
          <div key={phase}>
            <p style={S.sectionHead as React.CSSProperties}>{phaseLabel[phase]}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {items.map(item => {
                const done = mounted && item.checkId ? todayChecks.includes(item.checkId) : false
                const eta = minutesUntil(item.time)
                const isNow = mounted && !eta && item.checkId && !done

                const cardStyle: React.CSSProperties = {
                  display: 'flex', alignItems: 'flex-start', gap: '12px',
                  padding: '14px 16px', borderRadius: '12px',
                  border: done
                    ? '1px solid rgba(16,185,129,0.25)'
                    : isNow
                    ? '1px solid rgba(245,158,11,0.25)'
                    : '1px solid rgba(255,255,255,0.07)',
                  background: done
                    ? 'rgba(16,185,129,0.05)'
                    : isNow
                    ? 'rgba(245,158,11,0.05)'
                    : 'rgba(255,255,255,0.02)',
                  cursor: item.checkId ? 'pointer' : 'default',
                }

                const inner = (
                  <div style={cardStyle} onClick={() => handleCheck(item)}>
                    {/* Checkbox */}
                    {item.checkId ? (
                      <div style={{
                        width: '20px', height: '20px', borderRadius: '6px', flexShrink: 0, marginTop: '2px',
                        border: done ? '2px solid #10b981' : '2px solid rgba(255,255,255,0.2)',
                        background: done ? '#10b981' : 'transparent',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '11px', color: '#000',
                      }}>{done ? '✓' : ''}</div>
                    ) : <div style={{ width: '20px', flexShrink: 0 }} />}

                    <span style={{ fontSize: '20px', flexShrink: 0, marginTop: '1px' }}>{item.icon}</span>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' as const }}>
                        <span style={{ fontSize: '11px', color: '#6b7280', fontFamily: 'monospace' }}>{item.time}</span>
                        <span style={{ fontSize: '14px', fontWeight: 500, color: done ? '#6b7280' : '#e8e8f2', textDecoration: done ? 'line-through' : 'none' }}>
                          {item.label}
                        </span>
                        <span style={{ fontSize: '11px', color: '#4b5563' }}>{item.duration}</span>
                        {item.badge && (
                          <span style={{
                            fontSize: '10px', padding: '2px 8px', borderRadius: '99px',
                            background: 'rgba(16,185,129,0.12)', color: '#10b981',
                          }}>{item.badge}</span>
                        )}
                        {isNow && (
                          <span style={{
                            fontSize: '10px', padding: '2px 8px', borderRadius: '99px',
                            background: 'rgba(245,158,11,0.15)', color: '#f59e0b',
                            animation: 'pulse 2s infinite',
                          }}>NOW</span>
                        )}
                      </div>
                      <p style={{ fontSize: '12px', color: done ? '#4b5563' : '#6b7280', marginTop: '4px', lineHeight: 1.6 }}>
                        {item.subtitle}
                      </p>
                    </div>

                    {eta && !done && (
                      <span style={{ fontSize: '12px', color: '#4b5563', fontFamily: 'monospace', flexShrink: 0, marginTop: '2px' }}>
                        {eta}
                      </span>
                    )}
                  </div>
                )

                return item.link && !done ? (
                  <Link key={item.time + item.label} href={item.link} style={{ textDecoration: 'none', display: 'block' }}>
                    {inner}
                  </Link>
                ) : (
                  <div key={item.time + item.label}>{inner}</div>
                )
              })}
            </div>
          </div>
        )
      })}

      {/* 7-day streak */}
      <div style={S.card}>
        <p style={S.sectionHead as React.CSSProperties}>🔥 7-Day Streak</p>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'space-between' }}>
          {weekDays.map(d => (
            <div key={d.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              <div style={{
                width: '36px', height: '36px', borderRadius: '8px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '12px', fontWeight: 600,
                background: d.done ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.04)',
                color: d.done ? '#10b981' : '#4b5563',
                border: d.isToday ? '2px solid rgba(16,185,129,0.5)' : '2px solid transparent',
              }}>
                {d.done ? '✓' : '—'}
              </div>
              <span style={{ fontSize: '10px', color: '#4b5563' }}>{d.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
