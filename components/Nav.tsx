'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAppStore } from '@/store/app'
import { ALL_CHECKS } from '@/lib/schedule'
import { useEffect, useState } from 'react'

const TABS = [
  { href: '/today',       label: 'Today',      icon: '🏠' },
  { href: '/frequencies', label: 'Frequencies', icon: '🎵' },
  { href: '/breathwork',  label: 'Breathwork',  icon: '🌬' },
  { href: '/practices',   label: 'Practices',   icon: '🧘' },
  { href: '/journal',     label: 'Journal',     icon: '📓' },
  { href: '/stack',       label: 'Stack',       icon: '💊' },
]

export function Nav() {
  const pathname = usePathname()
  const { todayChecks } = useAppStore()
  const [time, setTime] = useState('')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const tick = () => setTime(new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Calcutta', hour12: false
    }))
    tick()
    const id = setInterval(tick, 10000)
    return () => clearInterval(id)
  }, [])

  const pct = mounted ? Math.round((todayChecks.length / ALL_CHECKS.length) * 100) : 0

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
      backgroundColor: 'rgba(8,8,15,0.97)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.07)',
    }}>
      <div style={{ height: '2px', backgroundColor: 'rgba(255,255,255,0.04)' }}>
        <div style={{
          height: '100%', width: `${pct}%`,
          background: 'linear-gradient(to right, #10b981, #06b6d4)',
          transition: 'width 0.7s ease',
        }} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', height: '50px', padding: '0 16px', gap: '8px' }}>
        <span style={{ fontSize: '13px', fontWeight: 700, color: 'white', marginRight: '4px', whiteSpace: 'nowrap' }}>
          🧠 <span style={{ color: '#10b981' }}>Consciousness OS</span>
        </span>
        <div style={{ display: 'flex', flex: 1, overflowX: 'auto', gap: '2px', scrollbarWidth: 'none' as const }}>
          {TABS.map(tab => {
            const active = pathname.startsWith(tab.href)
            return (
              <Link key={tab.href} href={tab.href} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '6px 10px', borderRadius: '8px',
                fontSize: '12px', fontWeight: 500, whiteSpace: 'nowrap' as const,
                textDecoration: 'none', transition: 'all 0.15s',
                backgroundColor: active ? 'rgba(16,185,129,0.15)' : 'transparent',
                color: active ? '#10b981' : '#6b7280',
              }}>
                <span>{tab.icon}</span>
                <span style={{ display: 'none' }} className="sm-show">{tab.label}</span>
              </Link>
            )
          })}
        </div>
        <div style={{ fontSize: '11px', color: '#4b5563', fontFamily: 'monospace', whiteSpace: 'nowrap' as const }}>
          {time}
        </div>
      </div>
    </nav>
  )
}
