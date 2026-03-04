'use client'

import { useState, useEffect, useRef } from 'react'
import { BREATH_MODES, type BreathModeKey } from '@/lib/data'
import { useAppStore } from '@/store/app'
import { showToast } from '@/components/Toast'

type Dir = 'in' | 'out' | 'hold' | 'hold-empty'

const SCALE: Record<Dir, string> = {
  'in':         'scale-[1.35]',
  'out':        'scale-[0.85]',
  'hold':       'scale-[1.35]',
  'hold-empty': 'scale-[0.85]',
}

const PHASE_COLOR: Record<Dir, string> = {
  'in':         'text-emerald-400',
  'out':        'text-cyan-400',
  'hold':       'text-amber-400',
  'hold-empty': 'text-blue-400',
}

export default function BreathworkPage() {
  const [mode, setMode] = useState<BreathModeKey>('478')
  const [running, setRunning] = useState(false)
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [cycleCount, setCycleCount] = useState(0)
  const [countdown, setCountdown] = useState(0)
  const [done, setDone] = useState(false)

  const addBreathSession = useAppStore(s => s.addBreathSession)
  const breathSessionsToday = useAppStore(s => s.breathSessionsToday)

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const stateRef = useRef({ phaseIdx: 0, cycleCount: 0, countdown: 0, running: false })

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
        // Advance phase
        const newPhaseIdx = (s.phaseIdx + 1) % phases.length
        const completedCycle = newPhaseIdx === 0

        if (completedCycle) {
          const newCycle = s.cycleCount + 1
          s.cycleCount = newCycle
          setCycleCount(newCycle)

          if (newCycle >= totalCycles) {
            clearInterval(intervalRef.current!)
            setRunning(false)
            stateRef.current.running = false
            setDone(true)
            addBreathSession()
            showToast('🌬 Breathwork complete!')
            return
          }
        }

        s.phaseIdx = newPhaseIdx
        setPhaseIdx(newPhaseIdx)
        const nextDur = phases[newPhaseIdx].dur
        s.countdown = nextDur
        setCountdown(nextDur)
      }
    }, 1000)
  }

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current) }, [])

  const currentPhase = phases[phaseIdx]
  const dir: Dir = (currentPhase?.dir as Dir) ?? 'in'

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">🌬 Breathwork</h1>
        <p className="text-gray-500 text-sm mt-1">Guided breathing with animated pacer</p>
      </div>

      {/* Mode selector */}
      <div className="flex gap-2 flex-wrap">
        {(Object.keys(BREATH_MODES) as BreathModeKey[]).map(k => (
          <button
            key={k}
            onClick={() => setMode(k)}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150
              ${mode === k ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-[#0f0f1a] border border-white/[0.07] text-gray-400 hover:text-gray-200'}`}
          >
            {BREATH_MODES[k].label}
          </button>
        ))}
      </div>

      {/* Description */}
      <div className="bg-[#0f0f1a] border border-white/[0.07] rounded-xl p-4">
        <p className="text-sm text-gray-400 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: config.desc }} />
      </div>

      {/* Animated circle */}
      <div className="flex flex-col items-center py-4">
        <div className="relative w-52 h-52">
          {/* Outer ring */}
          <div className="absolute inset-0 rounded-full border-2 border-white/[0.05]" />
          {/* Pulse ring */}
          {running && (
            <div className="absolute inset-0 rounded-full border-2 border-emerald-500/20"
              style={{ animation: 'pulse-ring 2s ease-in-out infinite' }} />
          )}
          {/* Breathing circle */}
          <div
            className={`absolute inset-4 rounded-full transition-transform
              ${running ? `duration-[${(currentPhase?.dur ?? 4) * 1000}ms] ease-in-out ${SCALE[dir]}` : ''}
              ${dir === 'in' || dir === 'hold'
                ? 'bg-gradient-radial from-emerald-500/20 to-transparent'
                : 'bg-gradient-radial from-cyan-500/15 to-transparent'}
            `}
            style={{
              background: dir === 'in' || dir === 'hold'
                ? 'radial-gradient(circle, rgba(16,185,129,0.18), rgba(16,185,129,0.03))'
                : 'radial-gradient(circle, rgba(6,182,212,0.15), rgba(6,182,212,0.02))',
              transition: running ? `transform ${currentPhase?.dur ?? 4}s ease-in-out` : 'none',
              transform: running ? SCALE[dir].replace('scale-[','scale(').replace(']',')') : 'scale(1)',
            }}
          />
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {!running && !done ? (
              <p className="text-gray-500 text-sm">Press Start</p>
            ) : done ? (
              <>
                <span className="text-3xl">✓</span>
                <p className="text-emerald-400 text-sm mt-1">Complete</p>
              </>
            ) : (
              <>
                <p className={`text-sm font-semibold ${PHASE_COLOR[dir]}`}>{currentPhase?.name}</p>
                <p className="text-5xl font-bold tabular-nums leading-none mt-1">{countdown}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Cycle {cycleCount + 1} / {totalCycles}
                </p>
              </>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={running ? pause : start}
            className="px-6 py-2.5 rounded-xl bg-emerald-500 text-black text-sm font-bold hover:bg-emerald-400 transition-colors"
          >
            {done ? 'Again' : running ? 'Pause' : cycleCount > 0 ? 'Resume' : 'Start'}
          </button>
          <button
            onClick={reset}
            className="px-5 py-2.5 rounded-xl bg-white/[0.07] text-sm text-gray-300 hover:bg-white/[0.12] transition-colors"
          >
            Reset
          </button>
        </div>

        <p className="text-xs text-gray-600 mt-4 text-center">
          Today: {breathSessionsToday} sessions completed
        </p>
      </div>

      {/* Wim Hof guide */}
      {mode === 'wimhof' && (
        <div className="bg-[#0f0f1a] border border-amber-500/20 rounded-xl p-4 space-y-3">
          <p className="text-xs font-semibold text-amber-400 uppercase tracking-widest">Full Round Guide</p>
          {[
            '30–40 deep breaths: full inhale (nose), exhale (mouth). 1 breath/1.5 sec. Tingling is normal — CO₂ dropping.',
            'Retention on EMPTY lungs after last exhale. Hold until urge is strong. Beginner: 1–2 min. Advanced: 3–5 min.',
            'Recovery breath: inhale fully, hold 15 sec, release. This is one complete round.',
            'Rest 1 min. Repeat 3–4 rounds total.',
          ].map((step, i) => (
            <div key={i} className="flex gap-3 text-sm">
              <span className="text-emerald-400 font-bold shrink-0">{i + 1}</span>
              <span className="text-gray-400">{step}</span>
            </div>
          ))}
          <p className="text-xs text-red-400 mt-2">⚠️ Never in water. Never driving. Pain = stop immediately.</p>
        </div>
      )}
    </div>
  )
}
