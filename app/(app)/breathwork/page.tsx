'use client'

import { useState, useEffect, useRef } from 'react'
import { BREATH_MODES, type BreathModeKey } from '@/lib/data'
import { useAppStore } from '@/store/app'
import { showToast } from '@/components/Toast'

type Dir = 'in' | 'out' | 'hold' | 'hold-empty'

export default function BreathworkPage() {
  const [mode, setMode] = useState<BreathModeKey>('478')
  const [running, setRunning] = useState(false)
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [cycleCount, setCycleCount] = useState(0)
  const [countdown, setCountdown] = useState(0)
  const [done, setDone] = useState(false)
  const [mounted, setMounted] = useState(false)

  const addBreathSession = useAppStore(s => s.addBreathSession)
  const breathSessionsToday = useAppStore(s => s.breathSessionsToday)

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const stateRef = useRef({ phaseIdx: 0, cycleCount: 0, countdown: 0, running: false })

  useEffect(() => { setMounted(true) }, [])

  const config = BREATH_MODES[mode]
  const phases = [...config.phases] as Array<{ name: string; dur: number; dir: string }>
  const totalCycles = config.totalCycles

  function reset() {
    if (intervalRef.current) clearInterval(intervalRef.current)
    setRunning(false); setPhaseIdx(0); setCycleCount(0)
    setCountdown(phases[0].dur); setDone(false)
    stateRef.current = { phaseIdx: 0, cycleCount: 0, countdown: phases[0].dur, running: false }
  }

  useEffect(() => { reset() }, [mode])

  function start() {
    if (done) { reset(); return }
    setRunning(true)
    stateRef.current.running = true
    if (countdown === 0) {
      const d = phases[0].dur
      setCountdown(d); stateRef.current.countdown = d
    }
    runTick()
  }

  function pause() {
    setRunning(false)
    stateRef.current.running = false
    if (intervalRef.current) clearInterval(intervalRef.current)
  }

  function runTick() {
    if (intervalRef.current) clearInterval(intervalRef.current)
    intervalRef.current = setInterval(() => {
      const s = stateRef.current
      if (!s.running) return
      s.countdown--
      setCountdown(s.countdown)
      if (s.countdown <= 0) {
        const newPhaseIdx = (s.phaseIdx + 1) % phases.length
        const completedCycle = newPhaseIdx === 0
        if (completedCycle) {
          const newCycle = s.cycleCount + 1
          s.cycleCount = newCycle
          setCycleCount(newCycle)
          if (newCycle >= totalCycles) {
            clearInterval(intervalRef.current!)
            setRunning(false); stateRef.current.running = false
            setDone(true); addBreathSession()
            showToast('🌬 Breathwork complete!')
            return
          }
        }
        s.phaseIdx = newPhaseIdx; setPhaseIdx(newPhaseIdx)
        s.countdown = phases[newPhaseIdx].dur; setCountdown(s.countdown)
      }
    }, 1000)
  }

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current) }, [])

  const currentPhase = phases[phaseIdx]
  const dir = (currentPhase?.dir ?? 'in') as Dir
  const isInhale = dir === 'in' || dir === 'hold'

  const circleScale = running ? (isInhale ? 1.35 : 0.85) : 1
  const circleColor = isInhale
    ? 'rgba(16,185,129,0.18)' : 'rgba(6,182,212,0.15)'
  const phaseColor = isInhale ? '#10b981' : dir === 'out' ? '#06b6d4' : '#f59e0b'

  const phaseSubtitle =
    dir === 'in' ? 'Breathe in slowly...' :
    dir === 'out' ? 'Breathe out slowly...' :
    dir === 'hold' ? 'Hold...' : 'Hold empty...'

  return (
    <div style={{ maxWidth: '480px', margin: '0 auto', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Header */}
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>🌬 Breathwork</h1>
        <p style={{ color: '#6b7280', fontSize: '14px' }}>Guided breathing with animated pacer</p>
      </div>

      {/* Mode selector */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {(Object.keys(BREATH_MODES) as BreathModeKey[]).map(k => (
          <button key={k} onClick={() => setMode(k)} style={{
            padding: '8px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: 500,
            border: mode === k ? '1px solid rgba(16,185,129,0.4)' : '1px solid rgba(255,255,255,0.07)',
            backgroundColor: mode === k ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.03)',
            color: mode === k ? '#10b981' : '#9ca3af',
            cursor: 'pointer', transition: 'all 0.15s',
          }}>
            {BREATH_MODES[k].label}
          </button>
        ))}
      </div>

      {/* Description */}
      <div style={{
        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '12px', padding: '16px',
      }}>
        <p style={{ fontSize: '13px', color: '#9ca3af', lineHeight: 1.7 }}
          dangerouslySetInnerHTML={{ __html: config.desc }} />
      </div>

      {/* Breathing circle */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px 0', gap: '20px' }}>
        <div style={{ position: 'relative', width: '208px', height: '208px', flexShrink: 0 }}>
          {/* Outer ring */}
          <div style={{
            position: 'absolute', inset: 0, borderRadius: '50%',
            border: '2px solid rgba(255,255,255,0.06)',
          }} />
          {/* Pulse ring */}
          {mounted && running && (
            <div style={{
              position: 'absolute', inset: 0, borderRadius: '50%',
              border: '2px solid rgba(16,185,129,0.2)',
              animation: 'pulse-ring 2s ease-in-out infinite',
            }} />
          )}
          {/* Breathing core — always render */}
          <div style={{
            position: 'absolute', inset: '16px', borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(16,185,129,0.18), rgba(16,185,129,0.02))',
            border: '1px solid rgba(16,185,129,0.2)',
            transform: mounted ? `scale(${circleScale})` : 'scale(1)',
            transition: (mounted && running) ? `transform ${currentPhase?.dur ?? 4}s ease-in-out` : 'transform 0.5s ease',
          }} />
          {/* Center text */}
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            gap: '4px',
          }}>
            {!running && !done ? (
              <p style={{ color: '#6b7280', fontSize: '14px' }}>Press Start</p>
            ) : done ? (
              <>
                <span style={{ fontSize: '32px' }}>✓</span>
                <p style={{ color: '#10b981', fontSize: '14px' }}>Complete!</p>
              </>
            ) : (
              <>
                <p style={{ fontSize: '13px', fontWeight: 600, color: phaseColor }}>
                  {currentPhase?.name}
                </p>
                <p style={{ fontSize: '52px', fontWeight: 700, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
                  {countdown}
                </p>
                <p style={{ fontSize: '11px', color: '#6b7280' }}>
                  Cycle {cycleCount + 1} / {totalCycles}
                </p>
              </>
            )}
          </div>
        </div>

        {/* Phase label */}
        {mounted && running && (
          <p style={{ fontSize: '13px', color: '#9ca3af', textAlign: 'center' }}>{phaseSubtitle}</p>
        )}

        {/* Controls */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={running ? pause : start} style={{
            padding: '10px 28px', borderRadius: '12px',
            background: '#10b981', color: '#000', fontSize: '14px', fontWeight: 700,
            border: 'none', cursor: 'pointer',
          }}>
            {done ? 'Again' : running ? 'Pause' : cycleCount > 0 ? 'Resume' : 'Start'}
          </button>
          <button onClick={reset} style={{
            padding: '10px 20px', borderRadius: '12px',
            background: 'rgba(255,255,255,0.07)', color: '#d1d5db', fontSize: '14px',
            border: 'none', cursor: 'pointer',
          }}>
            Reset
          </button>
        </div>

        {mounted && (
          <p style={{ fontSize: '12px', color: '#4b5563', textAlign: 'center' }}>
            Today: {breathSessionsToday} sessions completed
          </p>
        )}
      </div>

      {/* Wim Hof guide */}
      {mode === 'wimhof' && (
        <div style={{
          background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)',
          borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px',
        }}>
          <p style={{ fontSize: '11px', fontWeight: 600, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Full Round Guide
          </p>
          {[
            '30–40 deep breaths: full inhale (nose), exhale (mouth). 1 breath/1.5 sec. Tingling = normal.',
            'Retention on EMPTY lungs. Hold until urge is strong. Beginner: 1–2 min. Advanced: 3–5 min.',
            'Recovery breath: inhale fully, hold 15 sec, release. That\'s one round.',
            'Rest 1 min. Repeat 3–4 rounds total.',
          ].map((step, i) => (
            <div key={i} style={{ display: 'flex', gap: '12px', fontSize: '13px' }}>
              <span style={{ color: '#10b981', fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
              <span style={{ color: '#9ca3af', lineHeight: 1.6 }}>{step}</span>
            </div>
          ))}
          <p style={{ fontSize: '12px', color: '#ef4444', marginTop: '4px' }}>
            ⚠️ Never in water. Never driving. Pain = stop immediately.
          </p>
        </div>
      )}
    </div>
  )
}
