'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAppStore } from '@/store/app'
import { ALL_CHECKS } from '@/lib/schedule'
import { useEffect, useState } from 'react'

const TABS = [
  { href: '/today',       label: 'Today',       icon: '🏠' },
  { href: '/frequencies', label: 'Frequencies',  icon: '🎵' },
  { href: '/breathwork',  label: 'Breathwork',   icon: '🌬' },
  { href: '/practices',   label: 'Practices',    icon: '🧘' },
  { href: '/journal',     label: 'Journal',      icon: '📓' },
  { href: '/stack',       label: 'Stack',        icon: '💊' },
]

export function Nav() {
  const pathname = usePathname()
  const { todayChecks } = useAppStore()
  const [time, setTime] = useState('')

  useEffect(() => {
    const tick = () => {
      const now = new Date()
      setTime(now.toLocaleTimeString('en-IN', {
        hour: '2-digit', minute: '2-digit',
        timeZone: 'Asia/Calcutta', hour12: false
      }))
    }
    tick()
    const id = setInterval(tick, 10000)
    return () => clearInterval(id)
  }, [])

  const pct = Math.round((todayChecks.length / ALL_CHECKS.length) * 100)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#08080f]/95 backdrop-blur-xl border-b border-white/[0.07]">
      {/* progress line */}
      <div className="h-[2px] bg-white/[0.04]">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex items-center h-12 px-4 gap-2">
        <span className="text-sm font-bold text-white mr-1 hidden sm:block shrink-0">
          🧠 <span className="text-emerald-400">Consciousness OS</span>
        </span>
        <div className="flex flex-1 overflow-x-auto gap-0.5" style={{ scrollbarWidth: 'none' }}>
          {TABS.map(tab => (
            <Link
              key={tab.href}
              href={tab.href}
              className={`
                flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-150
                ${pathname.startsWith(tab.href)
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'text-gray-500 hover:text-gray-300 hover:bg-white/[0.05]'}
              `}
            >
              <span>{tab.icon}</span>
              <span className="hidden sm:block">{tab.label}</span>
            </Link>
          ))}
        </div>
        <div className="text-xs text-gray-600 font-mono tabular-nums ml-1 shrink-0">
          {time}
        </div>
      </div>
    </nav>
  )
}
