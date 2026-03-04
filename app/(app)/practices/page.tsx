'use client'

import { useState, useEffect, useRef } from 'react'

const CIRC = 2 * Math.PI * 52 // r=52

interface TimerProps {
  id: string
  defaultSeconds: number
  presets?: number[]
  color?: string
}

function PracticeTimer({ id, defaultSeconds, presets = [], color = 'emerald' }: TimerProps) {
  const [total, setTotal] = useState(defaultSeconds)
  const [remaining, setRemaining] = useState(defaultSeconds)
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const remRef = useRef(defaultSeconds)

  function start() {
    if (done) { reset(); return }
    setRunning(true)
    intervalRef.current = setInterval(() => {
      remRef.current--
      setRemaining(remRef.current)
      if (remRef.current <= 0) {
        clearInterval(intervalRef.current!)
        setRunning(false); setDone(true)
      }
    }, 1000)
  }
  function pause() { setRunning(false); clearInterval(intervalRef.current!) }
  function reset() {
    clearInterval(intervalRef.current!)
    setRunning(false); setDone(false)
    remRef.current = total; setRemaining(total)
  }
  function setPreset(secs: number) {
    clearInterval(intervalRef.current!)
    setRunning(false); setDone(false)
    setTotal(secs); remRef.current = secs; setRemaining(secs)
  }

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current) }, [])

  const pct = remaining / total
  const dashOffset = CIRC * (1 - pct)
  const mins = Math.floor(remaining / 60)
  const secs = remaining % 60

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      {presets.length > 0 && (
        <div className="flex gap-2">
          {presets.map(p => (
            <button key={p} onClick={() => setPreset(p)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all border
                ${total === p && !done
                  ? `border-${color}-500/40 bg-${color}-500/15 text-${color}-400`
                  : 'border-white/[0.07] bg-white/[0.04] text-gray-500 hover:text-gray-300'}`}>
              {p < 60 ? `${p}s` : `${p / 60} min`}
            </button>
          ))}
        </div>
      )}
      <div className="relative w-36 h-36">
        <svg className="-rotate-90 w-full h-full" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4"/>
          <circle
            cx="60" cy="60" r="52" fill="none"
            stroke={done ? '#10b981' : color === 'purple' ? '#a855f7' : color === 'amber' ? '#f59e0b' : '#10b981'}
            strokeWidth="4" strokeLinecap="round"
            strokeDasharray={CIRC} strokeDashoffset={dashOffset}
            style={{ transition: running ? 'stroke-dashoffset 0.9s linear' : 'none' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {done ? (
            <span className="text-2xl">✓</span>
          ) : (
            <span className="text-xl font-bold tabular-nums">
              {String(mins).padStart(2,'0')}:{String(secs).padStart(2,'0')}
            </span>
          )}
        </div>
      </div>
      <div className="flex gap-2">
        <button onClick={running ? pause : start}
          className="px-5 py-2 rounded-xl bg-emerald-500 text-black text-sm font-bold hover:bg-emerald-400 transition-colors">
          {done ? 'Again' : running ? 'Pause' : remaining < total ? 'Resume' : 'Start'}
        </button>
        <button onClick={reset}
          className="px-4 py-2 rounded-xl bg-white/[0.07] text-sm text-gray-300 hover:bg-white/[0.12] transition-colors">
          Reset
        </button>
      </div>
    </div>
  )
}

interface CollapsibleCardProps {
  icon: string; title: string; badge?: string; badgeColor?: string; children: React.ReactNode
}

function CollapsibleCard({ icon, title, badge, badgeColor = 'purple', children }: CollapsibleCardProps) {
  const [open, setOpen] = useState(false)
  const colorMap: Record<string, string> = {
    purple: 'bg-purple-500/15 text-purple-400',
    green: 'bg-emerald-500/15 text-emerald-400',
    gold: 'bg-amber-500/15 text-amber-400',
    teal: 'bg-cyan-500/15 text-cyan-400',
  }
  return (
    <div className="bg-[#0f0f1a] border border-white/[0.07] rounded-xl overflow-hidden">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 p-4 hover:bg-white/[0.03] transition-colors text-left">
        <span className="text-xl">{icon}</span>
        <span className="flex-1 font-semibold text-sm">{title}</span>
        {badge && <span className={`text-[10px] px-2 py-0.5 rounded-full ${colorMap[badgeColor]}`}>{badge}</span>}
        <span className="text-gray-600 text-xs">{open ? '▴' : '▾'}</span>
      </button>
      {open && <div className="px-4 pb-4">{children}</div>}
    </div>
  )
}

const CHAKRAS = [
  { name: 'Root (Muladhara)', color: 'red', hz: '396 Hz', practice: 'Mula bandha — gentle perineal contraction during meditation', physical: 'Grounding, squats, barefoot walking', activated: 'Genuine safety/stability, survival anxiety drops', emoji: '🔴' },
  { name: 'Sacral (Svadhisthana)', color: 'orange', hz: '417 Hz', practice: 'Pelvic breathing — breathe into lower belly, expand all directions', physical: 'Hip-opening yoga, dance, creative expression', activated: 'Creative flow, emotional fluidity', emoji: '🟠' },
  { name: 'Solar Plexus (Manipura)', color: 'yellow', hz: '528 Hz', practice: 'Uddiyana bandha — exhale fully, pull belly up and back', physical: 'Core strengthening, Kapalabhati, cold exposure', activated: 'Clear willpower, decisiveness, confidence', emoji: '🟡' },
  { name: 'Heart (Anahata)', color: 'green', hz: '639 Hz', practice: 'HeartMath 5-5 breathing + genuine gratitude focus', physical: 'Chest-opening yoga, genuine giving', activated: 'Chest warmth, expanded empathy, synchronicities increase', emoji: '💚' },
  { name: 'Throat (Vishuddha)', color: 'teal', hz: '741 Hz', practice: 'Bhramari — exhale as sustained "mmm" hum, feel bone vibration', physical: 'Singing, chanting, speaking your truth', activated: 'Clear effortless communication, expression flows', emoji: '🔵' },
  { name: 'Third Eye (Ajna)', color: 'indigo', hz: '852 Hz / 6 Hz theta', practice: 'Trataka — fixed gaze on candle flame 10–15 min', physical: 'Complete darkness, pineal decalcification', activated: 'Hypnagogic imagery, vivid dreams, forehead pressure', emoji: '🟣' },
  { name: 'Crown (Sahasrara)', color: 'violet', hz: '963 Hz', practice: 'Pure witnessing — complete silence + darkness, no technique', physical: 'Do not force — opens as lower chakras activate', activated: 'Temporary cessation of separate-self feeling, deep fullness', emoji: '⚪' },
]

export default function PracticesPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">🧘 Practices</h1>
        <p className="text-gray-500 text-sm mt-1">Guided protocols with built-in timers. Tap to expand.</p>
      </div>

      {/* Meditation tiers */}
      <div>
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Meditation</h2>
        <div className="space-y-2">
          <CollapsibleCard icon="🟢" title="Tier 1 — Breath Awareness (0–3 months)" badge="Beginner" badgeColor="green">
            <p className="text-sm text-gray-400 mb-3 leading-relaxed">
              <strong className="text-gray-200">Goal:</strong> Stabilize attention. Learn to observe the mind without being it.
            </p>
            {[
              'Sit comfortably, spine straight, eyes closed.',
              'Focus only on the physical sensation of breath at the nostrils.',
              'When mind wanders (every 8–30 sec at first) — gently return. No judgment.',
              '10 min daily, same time every day. No app, no music needed.',
            ].map((s, i) => <div key={i} className="flex gap-3 text-sm text-gray-400 py-1.5 border-b border-white/[0.05] last:border-0">
              <span className="text-emerald-400 font-bold shrink-0">{i+1}</span>{s}
            </div>)}
            <p className="text-xs text-gray-500 mt-3"><strong className="text-gray-300">Milestone:</strong> 2–3 min continuous attention without involuntary drift.</p>
            <PracticeTimer id="tier1" defaultSeconds={600} presets={[600, 900]} />
          </CollapsibleCard>

          <CollapsibleCard icon="🟡" title="Tier 2 — Theta + Visualization (3–12 months)" badge="Intermediate" badgeColor="gold">
            <p className="text-sm text-gray-400 mb-3 leading-relaxed">
              <strong className="text-gray-200">Goal:</strong> Access theta on demand. Begin subconscious reprogramming.
            </p>
            {[
              'Headphones on. Start 6 Hz binaural from Frequencies tab.',
              '5 min body scan — head to toe, consciously relax each area.',
              '5 min passive awareness — no object, just notice what arises.',
              '10 min vivid visualization — outcome as already real, first person, all senses.',
            ].map((s, i) => <div key={i} className="flex gap-3 text-sm text-gray-400 py-1.5 border-b border-white/[0.05] last:border-0">
              <span className="text-amber-400 font-bold shrink-0">{i+1}</span>{s}
            </div>)}
            <p className="text-xs text-gray-500 mt-3"><strong className="text-gray-300">Milestone:</strong> Spontaneous hypnagogic imagery (geometric patterns, faces, scenes). That IS theta.</p>
            <PracticeTimer id="tier2" defaultSeconds={1200} presets={[1200, 1800]} color="amber" />
          </CollapsibleCard>

          <CollapsibleCard icon="🔵" title="Tier 3 — Monroe Gateway (12+ months)" badge="Advanced" badgeColor="teal">
            <p className="text-sm text-gray-400 mb-3 leading-relaxed">
              <strong className="text-gray-200">Goal:</strong> Extended theta/delta. Focus 10 stabilisation (body asleep, mind awake).
            </p>
            {[
              '4–7 Hz binaural (headphones). Dark, quiet room.',
              '20 min full body relaxation scan — deeper than Tier 2.',
              'Focus 10: body asleep, mind awake. Hold without collapsing into sleep.',
              'Focus 12: awareness begins expanding beyond body boundary.',
              'Document every session. Patterns emerge over weeks.',
            ].map((s, i) => <div key={i} className="flex gap-3 text-sm text-gray-400 py-1.5 border-b border-white/[0.05] last:border-0">
              <span className="text-cyan-400 font-bold shrink-0">{i+1}</span>{s}
            </div>)}
            <p className="text-xs text-gray-500 mt-3"><strong className="text-gray-300">Milestone:</strong> Stable Focus 10 for 10+ min. Information you verify after the session.</p>
            <PracticeTimer id="tier3" defaultSeconds={2700} presets={[1800, 2700, 3600]} color="purple" />
          </CollapsibleCard>
        </div>
      </div>

      {/* Manifestation */}
      <div>
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Manifestation</h2>
        <CollapsibleCard icon="✨" title="5-Step Manifestation Protocol" badge="Core Daily" badgeColor="purple">
          <div className="bg-amber-500/[0.07] border border-amber-500/20 rounded-lg p-3 mb-4">
            <p className="text-xs text-amber-200 leading-relaxed">
              <strong>Critical:</strong> Visualize from "this IS real now" — not "I want this."
              The emotion of wanting programs more wanting. The emotion of gratitude for already-having programs the subconscious toward having.
            </p>
          </div>
          {[
            { n:'1', title:'Enter Theta (7 min)', color:'text-emerald-400', desc:'Wim Hof 2 rounds OR 4-7-8 ×4 + 6 Hz binaural + full body relaxation scan.' },
            { n:'2', title:'Heart Coherence (3 min)', color:'text-emerald-400', desc:'5-5 breathing + hand on heart + recall a specific memory that produces genuine warmth. Hold until chest warmth spreads. This is the carrier wave.' },
            { n:'3', title:'Vivid Visualization (10 min)', color:'text-emerald-400', desc:'Outcome as already real. First person. All senses. The emotion of ALREADY HAVING.' },
            { n:'4', title:'Release (2 min)', color:'text-emerald-400', desc:'Let image dissolve. Release attachment to how/when. High cortisol blocks the channel. Ask clearly, then let go.' },
            { n:'5', title:'Aligned Action', color:'text-emerald-400', desc:'What one thing today moves toward this? Do it. The practice without action is spiritually cosplaying.' },
          ].map(step => (
            <div key={step.n} className="flex gap-3 py-2.5 border-b border-white/[0.05] last:border-0">
              <span className={`${step.color} font-bold text-sm shrink-0 w-4`}>{step.n}</span>
              <div>
                <p className="text-sm font-medium text-gray-200">{step.title}</p>
                <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
          <PracticeTimer id="manif" defaultSeconds={1200} presets={[1200, 1800]} color="purple" />
        </CollapsibleCard>
      </div>

      {/* Trataka */}
      <div>
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Third Eye</h2>
        <CollapsibleCard icon="🕯" title="Trataka — Candle Gazing (3×/week)" badge="3×/week" badgeColor="gold">
          <p className="text-sm text-gray-400 mb-3 leading-relaxed">
            Fixed gaze on a candle flame. <strong className="text-gray-200">Most direct third eye/pineal activation available without substances.</strong> Stimulates the retinal-pineal tract — the same pathway the pineal evolved to use.
          </p>
          {[
            'Dark room. Candle at eye level, 60–90 cm away.',
            'Fix gaze on base of flame. Eyes open, minimal blinking.',
            'When eyes water — close them. See afterimage at forehead (third eye point). Hold it.',
            'When image fades — reopen and repeat. 10–15 min total.',
          ].map((s, i) => <div key={i} className="flex gap-3 text-sm text-gray-400 py-1.5 border-b border-white/[0.05] last:border-0">
            <span className="text-amber-400 font-bold shrink-0">{i+1}</span>{s}
          </div>)}
          <PracticeTimer id="trataka" defaultSeconds={600} presets={[600, 900]} color="amber" />
        </CollapsibleCard>
      </div>

      {/* Chakras */}
      <div>
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Chakra Work — Bottom Up</h2>
        <p className="text-xs text-gray-500 mb-3">Always work root → crown. Opening upper chakras without stable lower ones = destabilisation.</p>
        <div className="space-y-2">
          {CHAKRAS.map(c => (
            <CollapsibleCard key={c.name} icon={c.emoji} title={c.name} badge={c.hz} badgeColor="teal">
              <div className="space-y-2 text-sm">
                <div><span className="text-gray-500">Physical: </span><span className="text-gray-300">{c.physical}</span></div>
                <div><span className="text-gray-500">Practice: </span><span className="text-gray-300">{c.practice}</span></div>
                <div><span className="text-gray-500">Activated when: </span><span className="text-gray-300">{c.activated}</span></div>
              </div>
              <PracticeTimer id={`chakra-${c.name}`} defaultSeconds={600} presets={[600, 900]} />
            </CollapsibleCard>
          ))}
        </div>
      </div>
    </div>
  )
}
