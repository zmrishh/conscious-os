'use client'

import { SUPPLEMENTS, ROADMAP } from '@/lib/data'

function SupplementCard({ s }: { s: typeof SUPPLEMENTS[0] }) {
  const borderTop =
    s.color === 'green'  ? 'border-t-2 border-t-emerald-500' :
    s.color === 'teal'   ? 'border-t-2 border-t-cyan-500' :
    s.color === 'gold'   ? 'border-t-2 border-t-amber-500' :
    s.color === 'purple' ? 'border-t-2 border-t-purple-500' :
    s.color === 'red'    ? 'border-t-2 border-t-red-500' :
                           'border-t-2 border-t-amber-400'

  return (
    <div className={`border border-white/[0.07] rounded-xl p-4 bg-[#0f0f1a] ${borderTop}`}>
      <div className="flex items-start gap-2 mb-2">
        <span className="text-2xl">{s.icon}</span>
        <div>
          <p className="font-semibold text-sm">{s.name}</p>
          <p className="text-xs text-amber-400 font-mono">{s.dose}</p>
        </div>
        <span className="ml-auto text-[10px] bg-white/[0.06] px-2 py-1 rounded-lg text-gray-400 shrink-0">
          {s.timing}
        </span>
      </div>
      <p className="text-xs text-gray-500 leading-relaxed mt-2 pt-2 border-t border-white/[0.05]">{s.why}</p>
      <div className="mt-2 text-[10px] text-gray-600">Add in Phase {s.phase}</div>
    </div>
  )
}

function RoadmapCard({ r }: { r: typeof ROADMAP[0] }) {
  const border =
    r.color === 'green'  ? 'border-l-2 border-l-emerald-500' :
    r.color === 'amber'  ? 'border-l-2 border-l-amber-500' :
    r.color === 'teal'   ? 'border-l-2 border-l-cyan-500' :
                           'border-l-2 border-l-purple-500'

  const text =
    r.color === 'green'  ? 'text-emerald-400' :
    r.color === 'amber'  ? 'text-amber-400' :
    r.color === 'teal'   ? 'text-cyan-400' :
                           'text-purple-400'

  return (
    <div className={`border border-white/[0.07] rounded-xl p-4 bg-[#0f0f1a] ${border}`}>
      <div className="flex items-center gap-2 mb-1">
        <span className={`text-xs font-bold tabular-nums ${text}`}>{r.period}</span>
        <span className="text-sm font-semibold">{r.title}</span>
      </div>
      <ul className="space-y-1 mt-2">
        {r.items.map((item, i) => (
          <li key={i} className="text-xs text-gray-400 flex gap-2">
            <span className={`${text} shrink-0`}>✦</span>
            {item}
          </li>
        ))}
      </ul>
      <p className="text-xs text-gray-500 mt-3 pt-2 border-t border-white/[0.05] italic">
        Goal: {r.goal}
      </p>
      {r.supplements.length > 0 && (
        <div className="flex gap-1.5 mt-2 flex-wrap">
          {r.supplements.map(s => (
            <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-gray-400">
              💊 {s}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export default function StackPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">💊 The Stack</h1>
        <p className="text-gray-500 text-sm mt-1">
          Biochemical support layer. Research each before starting. All available in India online.
        </p>
      </div>

      {/* Supplements */}
      <div>
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">Supplements</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SUPPLEMENTS.map(s => <SupplementCard key={s.name} s={s} />)}
        </div>
        <div className="mt-4 p-4 bg-red-500/[0.05] border border-red-500/15 rounded-xl">
          <p className="text-xs text-gray-400 leading-relaxed">
            <strong className="text-red-400">⚠️ Not medical advice.</strong> Research each before starting.
            If on any medication, consult a doctor. Start one at a time to test tolerance.
            Most are food-derived at these doses and very safe for healthy adults.
          </p>
        </div>
      </div>

      {/* Integration principles */}
      <div>
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">Integration Principles</h2>
        <div className="space-y-3">
          {[
            { n: '1', title: 'The Observer', icon: '👁', desc: 'The ability to watch your thoughts without being them. Happens naturally through consistent meditation — cannot be forced. Keep sitting.' },
            { n: '2', title: 'The Body as Instrument', icon: '🫀', desc: 'Every emotion has a physical location. Fear: chest/gut. Grief: throat. Anger: jaw/shoulders. Track WHERE you feel things. When you find tension — breathe into it.' },
            { n: '3', title: 'Frequency Hygiene', icon: '📡', desc: 'Your dominant emotional state broadcasts a frequency that filters reality (RAS), attracts resonant experiences, and affects people around you. Audit media, social env, thought patterns with the same seriousness as your diet.' },
            { n: '4', title: 'The Feedback Loop', icon: '🔄', desc: 'Date, practice, duration, observations. 90 days. The correlations between inner state and outer life will be more convincing than anything in this document. You are your own lab.' },
            { n: '5', title: 'The Paradox', icon: '☯', desc: 'The harder you try to have experiences, the less they come. Grasping is high-cortisol beta — the exact opposite of the theta state. Show up. Do the work. Release attachment to outcomes. The practice IS the point.' },
          ].map(p => (
            <div key={p.n} className="flex gap-4 bg-[#0f0f1a] border border-white/[0.07] rounded-xl p-4">
              <span className="text-2xl shrink-0">{p.icon}</span>
              <div>
                <p className="font-semibold text-sm mb-1">{p.title}</p>
                <p className="text-xs text-gray-500 leading-relaxed">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Progression roadmap */}
      <div>
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">📈 Progression Roadmap</h2>
        <div className="space-y-3">
          {ROADMAP.map(r => <RoadmapCard key={r.period} r={r} />)}
        </div>
      </div>

      {/* One-page synthesis */}
      <div className="bg-gradient-to-br from-purple-500/[0.08] to-cyan-500/[0.08] border border-purple-500/20 rounded-xl p-6 text-center">
        <p className="text-lg font-bold mb-3">🧭 The One-Page Synthesis</p>
        <p className="text-sm text-gray-300 leading-relaxed max-w-md mx-auto">
          <strong className="text-purple-300">You are a consciousness field, temporarily focused in a biological instrument.</strong>
          <br/><br/>
          The practices are not adding something supernatural. They are removing obstructions —
          calcification, cortisol, blue light, fluoride, chronic beta-state, unprocessed emotion —
          that prevent what is already natural.
          <br/><br/>
          <em className="text-gray-500">"The map is not the territory. The territory is your direct experience."</em>
        </p>
      </div>
    </div>
  )
}
