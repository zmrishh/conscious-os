'use client'

import { useState, useRef, useEffect } from 'react'

const CIRC = 2 * Math.PI * 52

interface TimerProps { id: string; defaultSecs: number; presets?: number[] }

export function PracticeTimer({ id, defaultSecs, presets = [] }: TimerProps) {
  const [total, setTotal]       = useState(defaultSecs)
  const [remaining, setRem]     = useState(defaultSecs)
  const [running, setRunning]   = useState(false)
  const [done, setDone]         = useState(false)
  const intRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const remRef = useRef(defaultSecs)

  function start() {
    if (done) { reset(); return }
    setRunning(true)
    intRef.current = setInterval(() => {
      remRef.current--; setRem(remRef.current)
      if (remRef.current <= 0) { clearInterval(intRef.current!); setRunning(false); setDone(true) }
    }, 1000)
  }
  function pause() { setRunning(false); clearInterval(intRef.current!) }
  function reset() {
    clearInterval(intRef.current!); setRunning(false); setDone(false)
    remRef.current = total; setRem(total)
  }
  function setPreset(s: number) {
    clearInterval(intRef.current!); setRunning(false); setDone(false)
    setTotal(s); remRef.current = s; setRem(s)
  }
  useEffect(() => () => { if (intRef.current) clearInterval(intRef.current) }, [])

  const pct = remaining / total
  const offset = CIRC * (1 - pct)
  const mins = Math.floor(remaining / 60)
  const secs = remaining % 60

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', paddingTop: '16px' }}>
      {presets.length > 0 && (
        <div style={{ display: 'flex', gap: '8px' }}>
          {presets.map(p => (
            <button key={p} onClick={() => setPreset(p)} style={{
              padding: '4px 14px', borderRadius: '8px', fontSize: '12px',
              border: total === p ? '1px solid rgba(16,185,129,0.4)' : '1px solid rgba(255,255,255,0.07)',
              background: total === p ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.04)',
              color: total === p ? '#10b981' : '#9ca3af', cursor: 'pointer',
            }}>{p < 60 ? `${p}s` : `${p/60} min`}</button>
          ))}
        </div>
      )}
      <div style={{ position: 'relative', width: '120px', height: '120px' }}>
        <svg style={{ transform: 'rotate(-90deg)', width: '100%', height: '100%' }} viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4"/>
          <circle cx="60" cy="60" r="52" fill="none" stroke={done ? '#10b981' : '#10b981'}
            strokeWidth="4" strokeLinecap="round"
            strokeDasharray={CIRC} strokeDashoffset={offset}
            style={{ transition: running ? 'stroke-dashoffset 0.9s linear' : 'none' }}/>
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {done
            ? <span style={{ fontSize: '28px' }}>✓</span>
            : <span style={{ fontSize: '18px', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                {String(mins).padStart(2,'0')}:{String(secs).padStart(2,'0')}
              </span>}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <button onClick={running ? pause : start} style={{
          padding: '8px 22px', borderRadius: '10px', background: '#10b981',
          color: '#000', fontSize: '13px', fontWeight: 700, border: 'none', cursor: 'pointer',
        }}>{done ? 'Again' : running ? 'Pause' : remaining < total ? 'Resume' : 'Start'}</button>
        <button onClick={reset} style={{
          padding: '8px 16px', borderRadius: '10px',
          background: 'rgba(255,255,255,0.07)', color: '#d1d5db',
          fontSize: '13px', border: 'none', cursor: 'pointer',
        }}>Reset</button>
      </div>
    </div>
  )
}

interface SectionProps { icon: string; title: string; badge?: string; children: React.ReactNode }

export function Section({ icon, title, badge, children }: SectionProps) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', overflow: 'hidden' }}>
      <button onClick={() => setOpen(!open)} style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: '12px',
        padding: '16px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left',
      }}>
        <span style={{ fontSize: '20px' }}>{icon}</span>
        <span style={{ flex: 1, fontSize: '14px', fontWeight: 600, color: '#e8e8f2' }}>{title}</span>
        {badge && (
          <span style={{ fontSize: '10px', padding: '3px 8px', borderRadius: '99px', background: 'rgba(168,85,247,0.15)', color: '#a855f7' }}>{badge}</span>
        )}
        <span style={{ color: '#6b7280', fontSize: '11px' }}>{open ? '▴' : '▾'}</span>
      </button>
      {open && <div style={{ padding: '0 16px 20px' }}>{children}</div>}
    </div>
  )
}

function Step({ n, title, desc, color = '#10b981' }: { n: string; title?: string; desc: string; color?: string }) {
  return (
    <div style={{ display: 'flex', gap: '12px', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      <span style={{ color, fontWeight: 700, fontSize: '13px', flexShrink: 0, width: '16px' }}>{n}</span>
      <div>
        {title && <p style={{ fontSize: '13px', fontWeight: 600, color: '#e8e8f2', marginBottom: '2px' }}>{title}</p>}
        <p style={{ fontSize: '12px', color: '#9ca3af', lineHeight: 1.6 }}>{desc}</p>
      </div>
    </div>
  )
}

const CHAKRAS = [
  { name: 'Root (Muladhara)',         emoji: '🔴', hz: '396 Hz',       practice: 'Mula bandha — gentle perineal contraction during meditation', physical: 'Grounding, squats, barefoot walking',    activated: 'Genuine safety and stability, survival anxiety drops' },
  { name: 'Sacral (Svadhisthana)',    emoji: '🟠', hz: '417 Hz',       practice: 'Pelvic breathing — breathe into lower belly, expand all directions', physical: 'Hip-opening yoga, dance, creative expression', activated: 'Creative flow, emotional fluidity' },
  { name: 'Solar Plexus (Manipura)', emoji: '🟡', hz: '528 Hz',       practice: 'Uddiyana bandha — exhale fully, pull belly up and back', physical: 'Core strengthening, Kapalabhati, cold exposure', activated: 'Clear willpower, decisiveness, confidence' },
  { name: 'Heart (Anahata)',          emoji: '💚', hz: '639 Hz',       practice: 'HeartMath 5-5 breathing + genuine gratitude focus',    physical: 'Chest-opening yoga, genuine giving',           activated: 'Chest warmth, expanded empathy, synchronicities increase' },
  { name: 'Throat (Vishuddha)',       emoji: '🔵', hz: '741 Hz',       practice: 'Bhramari — exhale as sustained "mmm" hum',            physical: 'Singing, chanting, speaking your truth',       activated: 'Clear effortless communication, expression flows' },
  { name: 'Third Eye (Ajna)',         emoji: '🟣', hz: '852 Hz / 6 Hz', practice: 'Trataka — fixed gaze on candle flame 10–15 min',     physical: 'Complete darkness, pineal decalcification',    activated: 'Hypnagogic imagery, vivid dreams, forehead pressure' },
  { name: 'Crown (Sahasrara)',        emoji: '⚪', hz: '963 Hz',       practice: 'Pure witnessing — silence + darkness, no technique',  physical: 'Do not force — opens as lower chakras activate', activated: 'Temporary cessation of separate-self feeling' },
]

export default function PracticesPage() {
  const pg: React.CSSProperties = { maxWidth: '640px', margin: '0 auto', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '20px' }
  const sh: React.CSSProperties = { fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }

  return (
    <div style={pg}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>🧘 Practices</h1>
        <p style={{ color: '#6b7280', fontSize: '14px' }}>Guided protocols with built-in timers. Tap to expand.</p>
      </div>

      {/* Meditation tiers */}
      <div>
        <p style={sh}>Meditation</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Section icon="🟢" title="Tier 1 — Breath Awareness (0–3 months)" badge="Beginner">
            <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '12px', lineHeight: 1.7 }}>
              <strong style={{ color: '#e8e8f2' }}>Goal:</strong> Stabilize attention. Learn to observe the mind without being it.
            </p>
            <Step n="1" desc="Sit comfortably, spine straight, eyes closed." />
            <Step n="2" desc="Focus only on the physical sensation of breath at the nostrils." />
            <Step n="3" desc="When mind wanders (every 8–30 sec) — gently return. No judgment." />
            <Step n="4" desc="10 min daily, same time every day. No app, no music needed." />
            <p style={{ fontSize: '12px', color: '#6b7280', margin: '12px 0 0' }}>
              <strong style={{ color: '#d1d5db' }}>Milestone:</strong> 2–3 min continuous attention without involuntary drift.
            </p>
            <PracticeTimer id="tier1" defaultSecs={600} presets={[600, 900]} />
          </Section>

          <Section icon="🟡" title="Tier 2 — Theta + Visualization (3–12 months)" badge="Intermediate">
            <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '12px', lineHeight: 1.7 }}>
              <strong style={{ color: '#e8e8f2' }}>Goal:</strong> Access theta on demand. Begin subconscious reprogramming.
            </p>
            <Step n="1" desc="Put on headphones. Start 6 Hz binaural from Frequencies tab." />
            <Step n="2" desc="5 min body scan — head to toe, consciously relax each area." />
            <Step n="3" desc="5 min passive awareness — no object, just notice what arises." />
            <Step n="4" desc="10 min vivid visualization — outcome as already real, first person, all senses." />
            <p style={{ fontSize: '12px', color: '#6b7280', margin: '12px 0 0' }}>
              <strong style={{ color: '#d1d5db' }}>Milestone:</strong> Spontaneous hypnagogic imagery. That IS theta.
            </p>
            <PracticeTimer id="tier2" defaultSecs={1200} presets={[1200, 1800]} />
          </Section>

          <Section icon="🔵" title="Tier 3 — Monroe Gateway (12+ months)" badge="Advanced">
            <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '12px', lineHeight: 1.7 }}>
              <strong style={{ color: '#e8e8f2' }}>Goal:</strong> Extended theta/delta. Focus 10 (body asleep, mind awake).
            </p>
            <Step n="1" desc="4–7 Hz binaural (headphones). Dark, quiet room." />
            <Step n="2" desc="20 min full body relaxation — deeper than Tier 2." />
            <Step n="3" desc="Focus 10: body asleep, mind awake. Hold without collapsing into sleep." />
            <Step n="4" desc="Focus 12: awareness begins expanding beyond body boundary." />
            <Step n="5" desc="Document every session. Patterns emerge over weeks." />
            <PracticeTimer id="tier3" defaultSecs={2700} presets={[1800, 2700, 3600]} />
          </Section>
        </div>
      </div>

      {/* Manifestation */}
      <div>
        <p style={sh}>Manifestation</p>
        <Section icon="✨" title="5-Step Manifestation Protocol" badge="Core Daily">
          <div style={{ background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '8px', padding: '12px', marginBottom: '14px' }}>
            <p style={{ fontSize: '12px', color: '#fcd34d', lineHeight: 1.7 }}>
              <strong>Critical:</strong> Visualize from "this IS real now" — not "I want this." The emotion of wanting programs more wanting. Gratitude for already-having programs the subconscious toward having.
            </p>
          </div>
          <Step n="1" title="Enter Theta (7 min)"       desc="Wim Hof 2 rounds OR 4-7-8 ×4 + 6 Hz binaural + full body relaxation scan." />
          <Step n="2" title="Heart Coherence (3 min)"   desc="5-5 breathing + hand on heart + specific memory that produces genuine warmth. Hold until chest warmth spreads. This is the carrier wave." />
          <Step n="3" title="Vivid Visualization (10 min)" desc="Outcome as already real. First person. All senses. The emotion of ALREADY HAVING." />
          <Step n="4" title="Release (2 min)"            desc="Let image dissolve. Release attachment to how/when. High cortisol blocks the channel. Ask clearly, then let go." />
          <Step n="5" title="Aligned Action"             desc="What one thing today moves toward this? Do it. The practice without action is spiritually cosplaying." />
          <PracticeTimer id="manif" defaultSecs={1200} presets={[1200, 1800]} />
        </Section>
      </div>

      {/* Trataka */}
      <div>
        <p style={sh}>Third Eye</p>
        <Section icon="🕯" title="Trataka — Candle Gazing (3×/week)" badge="3×/week">
          <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '12px', lineHeight: 1.7 }}>
            Fixed gaze on a candle flame. <strong style={{ color: '#e8e8f2' }}>Most direct third eye/pineal activation available without substances.</strong> Stimulates the retinal-pineal tract.
          </p>
          <Step n="1" desc="Dark room. Candle at eye level, 60–90 cm away." />
          <Step n="2" desc="Fix gaze on base of flame. Eyes open, minimal blinking." />
          <Step n="3" desc="When eyes water — close them. See afterimage at forehead (third eye point). Hold it." />
          <Step n="4" desc="When image fades — reopen and repeat. 10–15 min total." />
          <PracticeTimer id="trataka" defaultSecs={600} presets={[600, 900]} />
        </Section>
      </div>

      {/* Chakras */}
      <div>
        <p style={sh}>Chakra Work — Bottom Up</p>
        <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '10px' }}>Always work root → crown. Opening upper chakras without stable lower ones = destabilisation.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {CHAKRAS.map(c => (
            <Section key={c.name} icon={c.emoji} title={c.name} badge={c.hz}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                <div><span style={{ color: '#6b7280' }}>Physical: </span><span style={{ color: '#d1d5db' }}>{c.physical}</span></div>
                <div><span style={{ color: '#6b7280' }}>Practice: </span><span style={{ color: '#d1d5db' }}>{c.practice}</span></div>
                <div><span style={{ color: '#6b7280' }}>Activated when: </span><span style={{ color: '#d1d5db' }}>{c.activated}</span></div>
              </div>
              <PracticeTimer id={`chakra-${c.name}`} defaultSecs={600} presets={[600, 900]} />
            </Section>
          ))}
        </div>
      </div>
    </div>
  )
}
